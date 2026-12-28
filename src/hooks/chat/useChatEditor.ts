"use client";

import { Slice } from "@tiptap/pm/model";
import { useEditor, useEditorState, type Editor } from "@tiptap/react";
import { useEffect, useRef, useState } from "react";

import { CHAT_PROSE_CLASS } from "@/constants/chatComposer";
import { useChatShortcuts, useMentionOptions } from "@/hooks/chat/useChatMenus";
import type { ChatLinkDraft, ChatPerson } from "@/types/chat";
import { chatExtensions, type ChatEditorHost } from "@/utils/chatEditorExtensions";
import { markdownOf, readLink } from "@/utils/chatFormatting";
import { markdownToDoc, textToParagraphs } from "@/utils/chatMarkdown/toEditor";
import { createChatMenuStore } from "@/utils/chatMenuStore";

const EDITOR_CLASS = [
  CHAT_PROSE_CLASS,
  "max-h-60 min-h-[1.75rem] overflow-y-auto px-3 py-1.5 !outline-none",
  "[&_.is-editor-empty:first-child]:before:pointer-events-none [&_.is-editor-empty:first-child]:before:float-left [&_.is-editor-empty:first-child]:before:h-0",
  "[&_.is-editor-empty:first-child]:before:text-wt-text-faint [&_.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
].join(" ");

/** Code has no links. */
const linkDraftOf = (editor: Editor) => (editor.isActive("codeBlock") ? null : readLink(editor));

interface Options {
  /** Null outside chat: `people` says who can be mentioned. */
  conversationId: number | null;
  people?: readonly ChatPerson[];
  /** Enter starts a new line, and Cmd/Ctrl+Enter submits: for longer texts. */
  longText?: boolean;
  /** The box's name for screen readers, and its placeholder. */
  label: string;
  /** Markdown to start from (editing a message). */
  initial?: string;
  withShortcuts?: boolean;
  onSubmit: () => void;
  onCancel?: () => void;
  /** A file was pasted. */
  onFile?: (file: File) => void;
}

/** The formatted text box of chat: the editor, the list that opens on "@" or "/", the link dialog and the text as Markdown. */
export function useChatEditor({ conversationId, people: given, longText = false, label, initial, withShortcuts = false, onSubmit, onCancel, onFile }: Options) {
  const people = useMentionOptions(conversationId, given);
  const shortcuts = useChatShortcuts();
  const [menu] = useState(createChatMenuStore);
  // UI state: the link being added or changed, while its dialog is open.
  const [linkDraft, setLinkDraft] = useState<ChatLinkDraft | null>(null);

  // The editor is made once and lives outside React; through this it always reaches the functions of the latest render.
  const latest = useRef({ label, onSubmit, onCancel, onFile, people, shortcuts });
  useEffect(() => {
    latest.current = { label, onSubmit, onCancel, onFile, people, shortcuts };
  });

  // The rule cannot see that the editor calls these functions, not React: nothing drawn here depends on the ref.
  // eslint-disable-next-line react-hooks/refs
  const [extensions] = useState(() => {
    const host: ChatEditorHost = {
      placeholder: () => latest.current.label,
      submit: () => latest.current.onSubmit(),
      cancel: () => {
        latest.current.onCancel?.();
        return Boolean(latest.current.onCancel);
      },
      openLink: (target) => setLinkDraft(linkDraftOf(target)),
      people: (query) => latest.current.people(query),
      shortcuts: (query) => latest.current.shortcuts.find(query),
      runShortcut: (target, option) => {
        if (!latest.current.shortcuts.openPage(option)) target.chain().focus().insertContent(`${option.id} `).run();
      },
    };
    return chatExtensions(host, menu, { withShortcuts, longText });
  });

  const editor = useEditor({
    extensions,
    content: initial ? markdownToDoc(initial) : undefined,
    autofocus: "end",
    immediatelyRender: true, // only ever drawn in the browser (its components load with `ssr: false`)
    // Pasted text is kept as it is: only a web address in it becomes a link.
    enablePasteRules: ["link"],
    editorProps: {
      attributes: { class: EDITOR_CLASS, role: "textbox", "aria-multiline": "true", "aria-label": label },
      handleKeyDown: (_view, event) => {
        // Cmd/Ctrl+K is "add a link" here, not the app's search.
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") event.stopPropagation();
        return false;
      },
      handlePaste: (_view, event) => {
        const file = event.clipboardData?.files[0];
        if (!file || !latest.current.onFile) return false;
        latest.current.onFile(file);
        return true;
      },
      // A dropped file is taken by the box around the editor.
      handleDrop: (_view, event) => Boolean(event.dataTransfer?.files.length),
      clipboardTextParser: (text, _context, _plain, view) => {
        const { nodes } = view.state.schema;
        const lines = textToParagraphs(text).map((line) => nodes.paragraph.create(null, line.content?.map((part) => view.state.schema.text(part.text ?? ""))));
        return new Slice(nodes.doc.create(null, lines).content, 1, 1);
      },
    },
  });

  const { markdown, focused } = useEditorState({ editor, selector: ({ editor: now }) => ({ markdown: markdownOf(now), focused: now.isFocused }) });

  return { editor, menu, markdown, focused, shortcuts, linkDraft, openLink: () => setLinkDraft(linkDraftOf(editor)), closeLink: () => setLinkDraft(null) };
}

export type ChatEditorApi = ReturnType<typeof useChatEditor>;
