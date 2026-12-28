import { Extension, textblockTypeInputRule, type AnyExtension, type Editor, type Node, type Range } from "@tiptap/core";
import Mention, { type MentionOptions } from "@tiptap/extension-mention";
import { Placeholder } from "@tiptap/extensions";
import { PluginKey } from "@tiptap/pm/state";
import StarterKit from "@tiptap/starter-kit";
import Suggestion, { type SuggestionOptions } from "@tiptap/suggestion";

import { CHAT_COMPOSER_COPY as COPY } from "@/constants/chatComposer";
import type { ChatMenuOption } from "@/types/chat";
import { applyFormat, setTextLevel } from "@/utils/chatFormatting";
import { completeChatLink } from "@/utils/chatMarkdown/links";
import type { ChatMenuStore } from "@/utils/chatMenuStore";

/** What the editor asks of the component around it. Read each time, so the newest functions are always used. */
export interface ChatEditorHost {
  placeholder: () => string;
  submit: () => void;
  /** Escape. False when there is nothing to cancel. */
  cancel: () => boolean;
  openLink: (editor: Editor) => void;
  people: (query: string) => ChatMenuOption[];
  shortcuts: (query: string) => ChatMenuOption[];
  runShortcut: (editor: Editor, option: ChatMenuOption) => void;
}

/** These come before the ordinary keys of the editor: an open list takes Enter first, then sending. */
const MENU_PRIORITY = 1100;
const KEYS_PRIORITY = 1050;

/** TipTap's mention, picking from our own rows. */
const ChatMention = Mention as unknown as Node<MentionOptions<ChatMenuOption, ChatMenuOption>>;

type MenuConfig = Omit<SuggestionOptions<ChatMenuOption, ChatMenuOption>, "editor">;

function menuOn(char: string, label: string, store: ChatMenuStore, items: (query: string) => ChatMenuOption[], command: MenuConfig["command"]): MenuConfig {
  const show: NonNullable<ReturnType<NonNullable<MenuConfig["render"]>>["onStart"]> = (props) =>
    store.show({ label, options: props.items, anchor: props.clientRect?.() ?? null, pick: props.command });
  return {
    char,
    command,
    items: ({ query }) => items(query),
    render: () => ({ onStart: show, onUpdate: show, onExit: store.close, onKeyDown: ({ event }) => store.key(event.key) }),
  };
}

function insertMention({ editor, range, props }: { editor: Editor; range: Range; props: ChatMenuOption }) {
  const mention = { type: "mention", attrs: { id: props.id, label: props.label } };
  editor.chain().focus().insertContentAt(range, [mention, { type: "text", text: " " }]).run();
}

function shiftEnter(editor: Editor): boolean {
  if (editor.isActive("codeBlock")) return editor.commands.insertContent("\n");
  if (editor.isActive("listItem")) return editor.commands.setHardBreak();
  // Each line is a paragraph, so "- " or "> " works at the start of any of them. An empty line ends a quote.
  if (editor.isActive("blockquote")) return editor.commands.first(({ commands }) => [() => commands.liftEmptyBlock(), () => commands.splitBlock()]);
  return editor.commands.splitBlock();
}

function chatKeys(host: ChatEditorHost, longText: boolean) {
  return Extension.create({
    name: "chatKeys",
    priority: KEYS_PRIORITY,
    addKeyboardShortcuts() {
      const { editor } = this;
      const openLink = () => {
        host.openLink(editor);
        return true;
      };
      const submit = () => {
        host.submit();
        return true;
      };
      return {
        // In a long text, a list or a code block Enter goes on with it (the editor's own behaviour); anywhere else it sends.
        Enter: () => (longText || editor.isActive("listItem") || editor.isActive("codeBlock") ? false : submit()),
        "Mod-Enter": submit,
        "Shift-Enter": () => shiftEnter(editor),
        Escape: () => host.cancel(),
        "Mod-k": openLink,
        "Mod-Shift-u": openLink,
        "Mod-Shift-x": () => applyFormat(editor, "strike"),
        "Mod-Shift-9": () => applyFormat(editor, "blockquote"),
        "Mod-Shift-c": () => applyFormat(editor, "code"),
        "Mod-Alt-c": () => applyFormat(editor, "codeBlock"),
        "Mod-Alt-0": () => setTextLevel(editor, 0),
      };
    },
    // ``` turns into a code block at once, as in Slack.
    addInputRules() {
      return [textblockTypeInputRule({ find: /^```$/, type: this.editor.schema.nodes.codeBlock })];
    },
  });
}

/** "/" at the very start of a message opens the shortcuts. */
function chatShortcuts(host: ChatEditorHost, store: ChatMenuStore) {
  return Extension.create({
    name: "chatShortcuts",
    priority: MENU_PRIORITY,
    addProseMirrorPlugins() {
      const { editor } = this;
      return [
        Suggestion<ChatMenuOption, ChatMenuOption>({
          editor,
          pluginKey: new PluginKey("chatShortcuts"),
          startOfLine: true,
          allow: ({ range }) => range.from === 1,
          ...menuOn("/", COPY.shortcutList, store, host.shortcuts, ({ range, props }) => {
            editor.chain().focus().deleteRange(range).run();
            host.runShortcut(editor, props);
          }),
        }),
      ];
    },
  });
}

/** Everything the chat editor can do. `withShortcuts` is off while editing a message that was already sent. */
export function chatExtensions(host: ChatEditorHost, store: ChatMenuStore, { withShortcuts, longText }: { withShortcuts: boolean; longText: boolean }): AnyExtension[] {
  return [
    StarterKit.configure({
      heading: { levels: [1, 2, 3] },
      trailingNode: false,
      link: { openOnClick: false, defaultProtocol: "https", isAllowedUri: (url) => completeChatLink(url) !== null },
    }),
    Placeholder.configure({ placeholder: host.placeholder }),
    ChatMention.extend({ priority: MENU_PRIORITY }).configure({
      HTMLAttributes: { "data-mention": "" },
      suggestion: { allowSpaces: true, ...menuOn("@", longText ? COPY.mentionPeople : COPY.mentionList, store, host.people, insertMention) },
    }),
    chatKeys(host, longText),
    ...(withShortcuts ? [chatShortcuts(host, store)] : []),
  ];
}
