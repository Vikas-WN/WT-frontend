import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified, type PluggableList, type Processor } from "unified";

import type { MdNode } from "@/types/chatMarkdown";
import { safeChatLink } from "@/utils/chatMarkdown/links";
import { underlineSyntax, underlineTree } from "@/utils/chatMarkdown/underlineSyntax";

/** Placed between a mark and a letter where Markdown would not see the mark otherwise; it is never shown. */
export const JOINER = "\ufeff";
/** Invisible characters that are not part of what someone wrote (the server marks a date-only message with U+200B). */
const INVISIBLE = /[\ufeff\u200b]/g;

/** What "/shrug" sent before messages were Markdown: its backslash was meant to be seen. */
const OLD_SHRUG = "¯\\_(ツ)_/¯";
const SHRUG = "¯\\\\\\_(ツ)\\_/¯";

/**
 * Markdown that chat does not have. People paste logs, code and addresses: raw HTML, `&amp;`, tables, indented lines and a line
 * of dashes under a sentence all stay exactly the text they are.
 */
const NOT_IN_CHAT = [
  "characterReference",
  "codeIndented",
  "definition",
  "gfmFootnoteCall",
  "gfmFootnoteDefinition",
  "gfmPotentialFootnoteCall",
  "hardBreakEscape",
  "htmlFlow",
  "htmlText",
  "labelStartImage",
  "setextUnderline",
  "table",
  "tasklistCheck",
];

/** The only form of a mention the server checks (app/domain/chat_markdown.py). Anything else is shown as text. */
const MENTION = /^\[(?:\\.|[^[\]\\\n])*\]\(user:(\d{1,18})\)$/;

export function plainOf(node: MdNode): string {
  return node.value ?? (node.children ?? []).map(plainOf).join("");
}

function mentionFrom(node: MdNode, before: MdNode | undefined, source: string): MdNode | null {
  const [start, end] = [node.position?.start.offset, node.position?.end.offset];
  if (start === undefined || end === undefined || source[start - 1] !== "@" || !before?.value?.endsWith("@")) return null;
  const match = MENTION.exec(source.slice(start, end));
  if (!match) return null;
  const name = plainOf(node);
  return {
    type: "mention",
    userId: match[1],
    name,
    children: [{ type: "text", value: `@${name}` }],
    data: { hName: "span", hProperties: { dataMention: match[1] } },
  };
}

function tidyChildren(children: MdNode[], source: string): MdNode[] {
  const out: MdNode[] = [];
  for (const child of children) {
    const before = out[out.length - 1];
    if (child.type === "break") {
      out.push({ type: "text", value: "\n" });
    } else if (child.type === "link") {
      const mention = mentionFrom(child, before, source);
      if (mention) {
        before.value = (before.value ?? "").slice(0, -1);
        out.push(mention);
      } else if (safeChatLink(child.url)) {
        out.push(tidy({ ...child, title: null }, source));
      } else {
        out.push(...tidyChildren(child.children ?? [], source));
      }
    } else {
      out.push(tidy(child, source));
    }
  }
  return out.filter((node) => node.type !== "text" || node.value);
}

function tidy(node: MdNode, source: string): MdNode {
  const next: MdNode = { ...node };
  if (next.type === "text") next.value = (next.value ?? "").replace(INVISIBLE, "");
  if (next.type === "heading") next.depth = Math.min(next.depth ?? 1, 3);
  // Every list item holds paragraphs, so its line breaks show the same way as anywhere else.
  if (next.type === "list" || next.type === "listItem") next.spread = true;
  if (next.children) next.children = tidyChildren(next.children, source);
  return next;
}

/** Chat's Markdown: underline and mentions added, what chat does not have left as text, only safe links. */
function remarkChat(this: Processor) {
  const data = this.data() as Record<string, unknown[] | undefined>;
  (data.micromarkExtensions ??= []).push(underlineSyntax, { disable: { null: NOT_IN_CHAT } });
  (data.fromMarkdownExtensions ??= []).push(underlineTree);
  return (tree: unknown, file: unknown) => {
    const root = tidy(tree as MdNode, String(file));
    (tree as MdNode).children = root.children;
  };
}

export const CHAT_REMARK_PLUGINS: PluggableList = [[remarkGfm, { singleTilde: false }], remarkChat];

/** A stored message, ready for the parser. */
export function readableChatMarkdown(body: string): string {
  return body.replaceAll(OLD_SHRUG, SHRUG);
}

const parser = unified().use(remarkParse).use(CHAT_REMARK_PLUGINS).freeze();

export function parseChatMarkdown(body: string): MdNode {
  const source = readableChatMarkdown(body);
  return parser.runSync(parser.parse(source), source) as unknown as MdNode;
}
