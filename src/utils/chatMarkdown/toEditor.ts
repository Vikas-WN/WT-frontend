import type { ChatDocMark, ChatDocNode, MdNode } from "@/types/chatMarkdown";
import { parseChatMarkdown, plainOf } from "@/utils/chatMarkdown/remarkChat";

const MARKS: Record<string, string> = { strong: "bold", emphasis: "italic", delete: "strike", underline: "underline" };

const textNode = (text: string, marks: ChatDocMark[]): ChatDocNode => ({ type: "text", text, ...(marks.length ? { marks } : {}) });

/** Text with formatting, as lines (each a list of inline nodes). */
function toLines(nodes: MdNode[], marks: ChatDocMark[] = [], lines: ChatDocNode[][] = [[]]): ChatDocNode[][] {
  const add = (node: ChatDocNode) => lines[lines.length - 1].push(node);
  for (const node of nodes) {
    if (node.type === "text") {
      (node.value ?? "").split("\n").forEach((part, i) => {
        if (i > 0) lines.push([]);
        if (part) add(textNode(part, marks));
      });
    } else if (node.type === "inlineCode") {
      if (node.value) add(textNode(node.value, [{ type: "code" }]));
    } else if (node.type === "mention") {
      add({ type: "mention", attrs: { id: node.userId, label: node.name } });
    } else if (node.type === "link") {
      toLines(node.children ?? [], [...marks, { type: "link", attrs: { href: node.url } }], lines);
    } else {
      const mark = MARKS[node.type];
      toLines(node.children ?? [], mark && !marks.some((m) => m.type === mark) ? [...marks, { type: mark }] : marks, lines);
    }
  }
  return lines;
}

const paragraph = (content: ChatDocNode[]): ChatDocNode => ({ type: "paragraph", ...(content.length ? { content } : {}) });

/** Lines kept in one paragraph (inside a list item). */
const joined = (lines: ChatDocNode[][]) => lines.flatMap((line, i) => (i > 0 ? [{ type: "hardBreak" }, ...line] : line));

function toItem(item: MdNode): ChatDocNode {
  const content = (item.children ?? []).flatMap((child) => (child.type === "paragraph" ? [paragraph(joined(toLines(child.children ?? [])))] : toBlock(child)));
  return { type: "listItem", content: content[0]?.type === "paragraph" ? content : [paragraph([]), ...content] };
}

function toBlock(node: MdNode): ChatDocNode[] {
  switch (node.type) {
    case "paragraph":
      return toLines(node.children ?? []).map(paragraph);
    case "heading":
      return [{ type: "heading", attrs: { level: node.depth ?? 1 }, content: joined(toLines(node.children ?? [])) }];
    case "blockquote": {
      const content = toBlocks(node.children ?? []);
      return [{ type: "blockquote", content: content.length ? content : [paragraph([])] }];
    }
    case "list": {
      const content = (node.children ?? []).map(toItem);
      return [node.ordered ? { type: "orderedList", attrs: { start: node.start ?? 1 }, content } : { type: "bulletList", content }];
    }
    case "code":
      return [{ type: "codeBlock", ...(node.value ? { content: [textNode(node.value, [])] } : {}) }];
    case "thematicBreak":
      return [{ type: "horizontalRule" }];
    default:
      return plainOf(node) ? [paragraph([textNode(plainOf(node), [])])] : [];
  }
}

/** In the editor each line is a paragraph, and an empty one stands for the blank line between two of them. */
function toBlocks(nodes: MdNode[]): ChatDocNode[] {
  return nodes.flatMap((node, i) => (i > 0 && node.type === "paragraph" && nodes[i - 1].type === "paragraph" ? [paragraph([]), ...toBlock(node)] : toBlock(node)));
}

/** A stored message as the editor's document, to edit it. */
export function markdownToDoc(body: string): ChatDocNode {
  const content = toBlocks(parseChatMarkdown(body).children ?? []);
  return { type: "doc", content: content.length ? content : [paragraph([])] };
}

/** Plain text as lines, for pasting: nothing in it is read as Markdown. */
export function textToParagraphs(text: string): ChatDocNode[] {
  return text.split(/\r\n?|\n/).map((line) => paragraph(line ? [textNode(line, [])] : []));
}
