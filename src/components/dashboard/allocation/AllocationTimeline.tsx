import { ALLOCATION_COPY, TIMELINE_BAR_CLASS, TIMELINE_TEXT_CLASS } from "@/constants/allocationView";
import { cn } from "@/lib/utils";
import { formatApiDateDisplay } from "@/utils/apiDate";
import type { AllocationTimelineView } from "@/utils/allocationTimeline";

/** Start to end as a bar that fills with time, and how long is left in words. */
export function AllocationTimeline({ start, end, timeline, className }: { start: string; end: string; timeline: AllocationTimelineView; className?: string }) {
  const dates = start || end ? `${start ? formatApiDateDisplay(start) : "—"} – ${end ? formatApiDateDisplay(end) : ALLOCATION_COPY.noEnd}` : ALLOCATION_COPY.noDates;
  return (
    <span className={cn("block min-w-0", className)}>
      <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs">
        <span className={cn("font-medium", TIMELINE_TEXT_CLASS[timeline.tone])}>{timeline.label}</span>
        <span className="tabular-nums text-wt-text-muted">{dates}</span>
      </span>
      {timeline.percent === null ? (
        // No end date: a dashed line that runs on.
        <span aria-hidden className="mt-1.5 block border-t-2 border-dashed border-wt-border-md" />
      ) : (
        <span aria-hidden className="mt-1.5 block h-1 overflow-hidden rounded-full bg-wt-surface-3">
          <span className={cn("block h-full rounded-full", TIMELINE_BAR_CLASS[timeline.tone])} style={{ width: `${Math.max(timeline.percent, 2)}%` }} />
        </span>
      )}
    </span>
  );
}
