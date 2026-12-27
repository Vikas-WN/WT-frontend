export interface InlineSegment {
  kind: "text" | "code" | "strong";
  text: string;
}

const MARKED = /`([^`]+)`|\*\*([^*]+)\*\*/g;

/** Splits `code` and **strong** out of a sentence, so the wording can stay in constants. */
export function inlineSegments(source: string): InlineSegment[] {
  const segments: InlineSegment[] = [];
  let end = 0;
  for (const match of source.matchAll(MARKED)) {
    if (match.index > end) segments.push({ kind: "text", text: source.slice(end, match.index) });
    segments.push(match[1] ? { kind: "code", text: match[1] } : { kind: "strong", text: match[2] ?? "" });
    end = match.index + match[0].length;
  }
  if (end < source.length) segments.push({ kind: "text", text: source.slice(end) });
  return segments;
}

export const plainText = (source: string) => inlineSegments(source).map((segment) => segment.text).join("");
