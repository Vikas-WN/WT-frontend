import { SUMMARY_FACTS, SUMMARY_LABEL } from "@/constants/allocationView";
import type { SummaryKey } from "@/utils/allocationTimeline";
import { cn } from "@/lib/utils";

/** Three facts about today. Choosing one narrows the list to exactly those people; choosing it again shows everyone. */
export function AllocationSummary({ summary, selected, onSelect }: { summary: Record<SummaryKey, number>; selected: SummaryKey | null; onSelect: (key: SummaryKey) => void }) {
  return (
    <div role="group" aria-label={SUMMARY_LABEL} className="grid grid-cols-3 divide-x divide-wt-border overflow-hidden rounded-2xl border border-wt-border">
      {SUMMARY_FACTS.map(({ key, label }) => (
        <button key={key} type="button" aria-pressed={selected === key} onClick={() => onSelect(key)} className={cn("flex flex-col items-start px-4 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--wt-brand)] sm:px-5", selected === key ? "bg-wt-brand-soft" : "hover:bg-wt-surface-2/60")}>
          <span className={cn("block font-[family-name:var(--font-brand)] text-2xl font-semibold tabular-nums tracking-tight sm:text-3xl", selected === key ? "text-wt-brand" : "text-wt-text")}>{summary[key]}</span>
          <span className="mt-1 block text-xs text-wt-text-muted sm:text-sm">{label}</span>
        </button>
      ))}
    </div>
  );
}
