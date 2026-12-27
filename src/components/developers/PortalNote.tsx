import { Info } from "lucide-react";
import { InlineText } from "@/components/developers/InlineText";

export function PortalNote({ text }: { text: string }) {
  return (
    <div role="note" className="flex max-w-[76ch] gap-3 rounded-xl border border-wt-border bg-wt-brand-soft px-4 py-3 text-sm leading-relaxed text-wt-text">
      <Info className="mt-0.5 size-4 shrink-0 text-wt-brand" aria-hidden />
      <p className="min-w-0"><InlineText text={text} /></p>
    </div>
  );
}
