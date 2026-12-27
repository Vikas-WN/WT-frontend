import type { ChatDocMark, ChatDocNode } from "@/types/chatMarkdown";
import { safeChatLink } from "@/utils/chatMarkdown/links";
import { JOINER } from "@/utils/chatMarkdown/remarkChat";

/** Which of two marks that cover the same text goes on the outside. */
const MARK_ORDER = ["link", "bold", "italic", "strike", "underline"];
const DELIMITERS: Record<string, string> = { bold: "**", italic: "_", strike: "~~", underline: "++" };
/** These are only read as marks at the edge of a word. */
const WORD_EDGE_ONLY = new Set(["italic", "underline"]);

const WEB_ADDRESS = /https?:\/\/[^\s<>]+/g;
const AFTER_ADDRESS = /[.,!?;:'")\]*_~]+$/;

interface Piece {
  md: string;
  /** The first and last character as the parser sees them next to a mark. */
  first: string;
  last: string;
  marks: ChatDocMark[];
  blank: boolean;
}

const isWord = (char: string) => /[\p{L}\p{N}]/u.test(char);
/** What the parser takes for part of a word: anything but spaces, punctuation and symbols (it reads half an emoji as a letter). */
const readsAsWord = (char: string) => !/[\s\p{P}\p{S}]/u.test(char);

export function escapeText(text: string, inLink = false): string {
  const escaped = text
    .replace(/\\(?=[!-/:-@[-`{-~]|$)/g, "\\\\")
    .replace(/`/g, "\\`")
    .replace(/<(?=[a-z])/gi, "\\<")
    .replace(/~{2,}|\+{2,}|^[~+]|[~+]$/g, (run) => run.replace(/./g, "\\$&"))
    .replace(/_/g, (char, at: number, all: string) => (isWord(all[at - 1] ?? "") && isWord(all[at + 1] ?? "") ? char : `\\${char}`))
    .replace(/\*/g, (char, at: number, all: string) => (/\s/.test(all[at - 1] ?? "") && /\s/.test(all[at + 1] ?? "") ? char : `\\${char}`));
  return inLink ? escaped.replace(/[[\]]/g, "\\$&") : escaped.replace(/\](?=\()/g, "\\]");
}

/** Text outside a link: a web address in it is written as `<address>`, so nothing in the address is read as Markdown. */
function escapeWithAddresses(text: string): string {
  let out = "";
  let at = 0;
  for (const match of text.matchAll(WEB_ADDRESS)) {
    const address = match[0].replace(AFTER_ADDRESS, "");
    if (!safeChatLink(address)) continue;
    out += `${escapeText(text.slice(at, match.index))}<${address}>`;
    at = match.index + address.length;
  }
  return out + escapeText(text.slice(at));
}

function codeSpan(text: string): string {
  const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length));
  const fence = "`".repeat(longest + 1);
  const pad = /^`|`$|^ .*[^ ].* $/.test(text) ? " " : "";
  return `${fence}${pad}${text}${pad}${fence}`;
}

function linkOf(marks: ChatDocMark[]): string | null {
  return safeChatLink(String(marks.find((m) => m.type === "link")?.attrs?.href ?? ""));
}

function usableMarks(node: ChatDocNode): ChatDocMark[] {
  return (node.marks ?? []).filter((mark) => (mark.type === "link" ? linkOf([mark]) : mark.type in DELIMITERS));
}

const same = (a: ChatDocMark, b: ChatDocMark) => a.type === b.type && a.attrs?.href === b.attrs?.href;

function piecesOf(nodes: ChatDocNode[]): Piece[] {
  return nodes.flatMap((node): Piece[] => {
    if (node.type === "hardBreak") return [{ md: "\n", first: "\n", last: "\n", marks: [], blank: true }];
    const marks = usableMarks(node);
    if (node.type === "mention") {
      const md = `@[${escapeText(String(node.attrs?.label ?? "").replace(/\s+/g, " "), true)}](user:${node.attrs?.id})`;
      return [{ md, first: "@", last: ")", marks: marks.filter((m) => m.type !== "link"), blank: false }];
    }
    const text = node.text ?? "";
    if (node.marks?.some((m) => m.type === "code")) return text ? [{ md: codeSpan(text), first: "`", last: "`", marks: [], blank: false }] : [];
    const link = linkOf(marks);
    if (link && text === link && marks.length === 1) return [{ md: `<${link}>`, first: "<", last: ">", marks: [], blank: false }];
    // Spaces at either end are set apart: a mark may not begin or end with one.
    return (text.match(/^\s+|\s+$|\S(?:[\s\S]*\S)?/g) ?? []).map((part) => ({
      md: link ? escapeText(part, true) : escapeWithAddresses(part),
      first: part[0],
      last: part[part.length - 1],
      marks,
      blank: !part.trim(),
    }));
  });
}

/** A space keeps a mark only when the text on both sides of it has that mark. */
function settleSpaces(pieces: Piece[]): Piece[] {
  return pieces.map((piece, i) => {
    if (!piece.blank) return piece;
    const before = pieces.slice(0, i).findLast((p) => !p.blank)?.marks ?? [];
    const after = pieces.slice(i + 1).find((p) => !p.blank)?.marks ?? [];
    return { ...piece, marks: before.filter((mark) => after.some((other) => same(mark, other))) };
  });
}

const opening = (mark: ChatDocMark) => (mark.type === "link" ? "[" : DELIMITERS[mark.type]);
const closing = (mark: ChatDocMark) =>
  mark.type === "link" ? `](${String(mark.attrs?.href).trim().replace(/[()\\<>]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)})` : DELIMITERS[mark.type];

/** Whether Markdown would miss a mark here: it stands between a letter and something that is not one, or inside a word. */
function needsJoiner(left: string, right: string, closers: ChatDocMark[], openers: ChatDocMark[]): boolean {
  if (!left || !right || /\s/.test(left) || /\s/.test(right)) return false;
  const missed = (marks: ChatDocMark[], inner: string, outer: string) => {
    const delimiters = marks.filter((m) => m.type !== "link");
    if (!delimiters.length || !readsAsWord(outer)) return false;
    return !readsAsWord(inner) || marks.length > 1 || WORD_EDGE_ONLY.has(delimiters[0].type);
  };
  return missed(closers, left, right) || missed(openers, right, left);
}

/** The marks to add for a piece, the one that lasts longest on the outside, so they do not cross. */
function inOpeningOrder(marks: ChatDocMark[], ahead: Piece[]): ChatDocMark[] {
  const lasts = (mark: ChatDocMark) => {
    const end = ahead.findIndex((piece) => !piece.marks.some((other) => same(mark, other)));
    return end < 0 ? ahead.length : end;
  };
  return [...marks].sort((a, b) => lasts(b) - lasts(a) || MARK_ORDER.indexOf(a.type) - MARK_ORDER.indexOf(b.type));
}

/** One paragraph's text with its formatting, as Markdown. */
export function inlineToMarkdown(nodes: ChatDocNode[]): string {
  const pieces = settleSpaces(piecesOf(nodes));
  let open: ChatDocMark[] = [];
  let left = "";
  let out = "";
  [...pieces, { md: "", first: "", last: "", marks: [], blank: true }].forEach((piece, i) => {
    const ends = open.findIndex((mark) => !piece.marks.some((other) => same(mark, other)));
    const kept = ends < 0 ? open : open.slice(0, ends);
    const closers = open.slice(kept.length).reverse();
    // Never open one right before a space: it opens with the next word.
    const openers = piece.blank ? [] : inOpeningOrder(piece.marks.filter((mark) => !kept.some((other) => same(mark, other))), pieces.slice(i));
    out += closers.map(closing).join("") + (needsJoiner(left, piece.first, closers, openers) ? JOINER : "") + openers.map(opening).join("") + piece.md;
    open = [...kept, ...openers];
    left = piece.last;
  });
  return out;
}
