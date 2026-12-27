import { InlineText } from "@/components/developers/InlineText";

export function Paragraphs({ texts }: { texts: readonly string[] }) {
  return texts.map((text) => (
    <p key={text} className="max-w-[72ch] text-sm leading-relaxed text-wt-text-muted"><InlineText text={text} /></p>
  ));
}
