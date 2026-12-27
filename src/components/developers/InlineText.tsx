import { inlineSegments } from "@/utils/developerPortal/inlineText";

const TAGS = {
  code: "rounded-md bg-wt-surface-3 px-1.5 py-0.5 font-mono text-[0.85em] text-wt-text [overflow-wrap:anywhere]",
  strong: "font-semibold text-wt-text",
} as const;

/** A sentence from the constants, with `code` and **strong** shown as such. */
export function InlineText({ text }: { text: string }) {
  return inlineSegments(text).map((segment, index) => {
    switch (segment.kind) {
      case "code":
        return <code key={index} className={TAGS.code}>{segment.text}</code>;
      case "strong":
        return <strong key={index} className={TAGS.strong}>{segment.text}</strong>;
      default:
        return segment.text;
    }
  });
}
