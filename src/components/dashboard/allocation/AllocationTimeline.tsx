import { ALLOCATION_COPY, TIMELINE_BAR_CLASS, TIMELINE_TEXT_CLASS } from "@/constants/allocationView";
import { cn } from "@/lib/utils";
import { formatApiDateDisplay } from "@/utils/apiDate";
import type { AllocationTimelineView } from "@/utils/allocationTimeline";

/** Start to end as a bar that fills with time, and how long is left in words. */
export function AllocationTimeline({ start, end, timeline, className }: { start: string; end: string; timeline: AllocationTimelineView; className?: string }) {
  const dates = start || end ? `${start ? formatApiDateDisplay(start) : "—"} – ${end ? formatApiDateDisplay(end) : ALLOCATION_COPY.noEnd}` : ALLOCATION_COPY.noDates;
  return (
    <div className={cn("min-w-0", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs">
        <span className={cn("font-medium", TIMELINE_TEXT_CLASS[timeline.tone])}>{timeline.label}</span>
        <span className="tabular-nums text-wt-text-muted">{dates}</span>
      </div>
      <div aria-hidden className={cn("mt-2 h-1 overflow-hidden rounded-full bg-wt-surface-3", timeline.percent === null && "wt-alloc-open")}>
        {timeline.percent !== null ? <span className={cn("wt-alloc-fill block h-full rounded-full", TIMELINE_BAR_CLASS[timeline.tone])} style={{ width: `${Math.max(timeline.percent, 2)}%` }} /> : null}
      </div>
    </div>
  );
}
