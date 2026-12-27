import type { ChatDocNode } from "@/types/chatMarkdown";
import { inlineToMarkdown } from "@/utils/chatMarkdown/inlineToMarkdown";

/** Text at the start of a line that Markdown would read as a heading, quote, list or divider. */
function escapeLineStart(line: string): string {
  return line
    .replace(/^(\s*)([-+*]|#{1,6})(?=\s|$)/, "$1\\$2")
    .replace(/^(\s*)>/, "$1\\>")
    .replace(/^(\s*\d{1,9})([.)])(?=\s|$)/, "$1\\$2")
    .replace(/^(\s*)-(?=(?:\s*-){2,}\s*$)/, "$1\\-");
}

const textOf = (node: ChatDocNode): string => node.text ?? (node.content ?? []).map(textOf).join("");
const linesOf = (node: ChatDocNode) => inlineToMarkdown(node.content ?? []).split("\n").map(escapeLineStart).join("\n");
/** Every line but the first moved right, so it stays part of the list item. */
const indent = (text: string, width: number) => text.replace(/\n(?=[^\n])/g, `\n${" ".repeat(width)}`);

function codeBlock(node: ChatDocNode): string {
  const code = textOf(node);
  const fence = "`".repeat(Math.max(3, ...(code.match(/`+/g) ?? []).map((run) => run.length + 1)));
  return `${fence}\n${code}\n${fence}`;
}

function heading(node: ChatDocNode): string {
  const text = inlineToMarkdown(node.content ?? []).replace(/\n/g, " ").trim();
  return text ? `${"#".repeat(Number(node.attrs?.level ?? 1))} ${text.replace(/(^|\s)(#+)$/, "$1\\$2")}` : "";
}

function list(node: ChatDocNode): string {
  const first = Number(node.attrs?.start ?? 1);
  return (node.content ?? [])
    .map((item, i) => {
      const marker = node.type === "orderedList" ? `${first + i}. ` : "- ";
      return `${marker}${indent(blocks(item.content ?? [], "\n\n"), marker.length)}`.trimEnd();
    })
    .join("\n");
}

function block(node: ChatDocNode): string {
  switch (node.type) {
    case "heading":
      return heading(node);
    case "blockquote":
      return blocks(node.content ?? [], "\n")
        .split("\n")
        .map((line) => (line ? `> ${line}` : ">"))
        .join("\n");
    case "bulletList":
    case "orderedList":
      return list(node);
    case "codeBlock":
      return codeBlock(node);
    case "horizontalRule":
      return "---";
    default:
      return linesOf(node);
  }
}

/** Blocks one after the other; `betweenLines` separates two paragraphs (in the editor, two lines of the message). */
function blocks(nodes: ChatDocNode[], betweenLines: string): string {
  let out = "";
  nodes.forEach((node, i) => {
    const text = block(node);
    const before = nodes[i - 1]?.type;
    if (i > 0) out += before === "paragraph" && node.type === "paragraph" ? betweenLines : before === "paragraph" && /^(?:-|1\.) \S/.test(text) ? "\n" : "\n\n";
    out += text;
  });
  return out;
}

/** What was written in the editor as the Markdown that is stored. Empty when there is nothing to send. */
export function docToMarkdown(doc: ChatDocNode): string {
  return blocks(doc.content ?? [], "\n").trim();
}
