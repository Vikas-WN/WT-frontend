import type { Editor } from "@tiptap/core";
import type { Node as EditorNode } from "@tiptap/pm/model";
import { Selection } from "@tiptap/pm/state";

import type { ChatFormatId, ChatTextLevel } from "@/constants/chatComposer";
import type { ChatLinkDraft } from "@/types/chat";
import { docToMarkdown } from "@/utils/chatMarkdown/fromEditor";
import { textToParagraphs } from "@/utils/chatMarkdown/toEditor";

const written = new WeakMap<EditorNode, string>();

/** The message as it will be stored. Remembered per document, as it is asked for on every key and cursor move. */
export function markdownOf(editor: Editor): string {
  const { doc } = editor.state;
  const known = written.get(doc);
  if (known !== undefined) return known;
  const markdown = docToMarkdown(doc.toJSON());
  written.set(doc, markdown);
  return markdown;
}

/** Several lines become one code block, not one each; and a code block becomes lines again. */
function toggleCodeBlock(editor: Editor): boolean {
  const { doc, selection } = editor.state;
  // "Select all" reaches past the first and last line.
  const $from = doc.resolve(Math.max(selection.from, Selection.atStart(doc).from));
  const $to = doc.resolve(Math.min(selection.to, Selection.atEnd(doc).to));
  if ($from.sameParent($to) && $from.parent.type.name === "codeBlock") {
    const range = { from: $from.before(), to: $from.after() };
    return editor.chain().focus().insertContentAt(range, textToParagraphs($from.parent.textContent)).run();
  }
  const lines = $from.blockRange($to);
  if (!lines || $from.sameParent($to)) return editor.chain().focus().toggleCodeBlock().run();
  const text = doc.textBetween(lines.start, lines.end, "\n", (leaf) => (leaf.type.name === "mention" ? `@${leaf.attrs.label}` : "\n"));
  const block = { type: "codeBlock", ...(text ? { content: [{ type: "text", text }] } : {}) };
  return editor.chain().focus().insertContentAt({ from: lines.start, to: lines.end }, block).run();
}

/** Switches a format on or off. The link has its own dialog. */
export function applyFormat(editor: Editor, id: Exclude<ChatFormatId, "link">): boolean {
  const chain = editor.chain().focus();
  switch (id) {
    case "bold":
      return chain.toggleBold().run();
    case "italic":
      return chain.toggleItalic().run();
    case "underline":
      return chain.toggleUnderline().run();
    case "strike":
      return chain.toggleStrike().run();
    case "orderedList":
      return chain.toggleOrderedList().run();
    case "bulletList":
      return chain.toggleBulletList().run();
    case "blockquote":
      return chain.toggleBlockquote().run();
    case "code":
      return chain.toggleCode().run();
    case "codeBlock":
      return toggleCodeBlock(editor);
    case "divider":
      return chain.setHorizontalRule().run();
  }
}

export function setTextLevel(editor: Editor, level: ChatTextLevel): boolean {
  const chain = editor.chain().focus();
  return level === 0 ? chain.setParagraph().run() : chain.setHeading({ level }).run();
}

export function textLevelOf(editor: Editor): ChatTextLevel {
  return ([1, 2, 3] as const).find((level) => editor.isActive("heading", { level })) ?? 0;
}

/** Opens a list from its button: types the character, with a space first when it follows a word. */
export function typeTrigger(editor: Editor, char: string): void {
  const { $from } = editor.state.selection;
  const before = $from.parent.textBetween(Math.max(0, $from.parentOffset - 1), $from.parentOffset, undefined, "x");
  editor.chain().focus().insertContent(before && !/\s/.test(before) ? ` ${char}` : char).run();
}

/** The selected text, or the whole link the cursor is in. */
export function readLink(editor: Editor): ChatLinkDraft {
  if (editor.isActive("link")) editor.commands.extendMarkRange("link");
  const { from, to } = editor.state.selection;
  return { from, to, text: editor.state.doc.textBetween(from, to, " "), href: String(editor.getAttributes("link").href ?? "") };
}

/** Saves the link dialog: `href` empty removes the link. Text that was not changed keeps its other formatting. */
export function writeLink(editor: Editor, draft: ChatLinkDraft, text: string, href: string): void {
  const range = { from: draft.from, to: draft.to };
  const chain = editor.chain().focus();
  if (!href) {
    chain.setTextSelection(range).unsetLink().run();
    return;
  }
  if (draft.text && text === draft.text) chain.setTextSelection(range).setLink({ href }).setTextSelection(draft.to);
  else chain.insertContentAt(range, { type: "text", text, marks: [{ type: "link", attrs: { href } }] });
  chain
    .command(({ tr }) => {
      // What is typed next is not part of the link.
      tr.setStoredMarks(tr.selection.$from.marks().filter((mark) => mark.type.name !== "link"));
      return true;
    })
    .run();
}
