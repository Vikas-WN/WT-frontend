import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { formatTime12 } from "@/utils/timelog/timeInput";
import { buildDayTimeline, type TimedEntry } from "@/utils/timelog/dayTimeline";

export type TimelineEntry = TimedEntry & {
  label: string;
  tone: "approved" | "submitted" | "draft" | "rejected" | "editing" | "conflict";
};

const TONE_CLASS: Record<TimelineEntry["tone"], string> = {
  approved: "bg-emerald-500",
  submitted: "bg-indigo-500",
  draft: "bg-amber-400",
  rejected: "bg-rose-400/60",
  editing: "z-10 bg-[var(--wt-brand)] ring-2 ring-wt-surface-1",
  conflict: "z-10 bg-rose-500 ring-2 ring-wt-surface-1",
};

const tickLabel = (minutes: number) =>
  formatTime12(`${String(Math.floor(minutes / 60)).padStart(2, "0")}:00`).replace(":00", "");

/** The day drawn as one track, with each entry where it happened. The list below it carries the same facts as text. */
export function DayTimeline({ entries, label }: { entries: TimelineEntry[]; label: string }) {
  const { blocks, ticks } = buildDayTimeline(entries);
  return (
    <div role="img" aria-label={`${label}: ${blocks.map(({ entry }) => entry.label).join(", ") || "–"}`}>
      <div className="relative h-7 overflow-hidden rounded-lg bg-wt-surface-3/70">
        {ticks.map((tick) => (
          <span key={tick.minutes} className="absolute inset-y-0 w-px bg-wt-border" style={{ left: `${tick.left}%` }} />
        ))}
        {blocks.map(({ entry, left, width }, index) => (
          <span
            key={entry.id}
            title={entry.label}
            className={cn("wt-timeline-block absolute inset-y-1 rounded-md", TONE_CLASS[entry.tone])}
            style={{ left: `${left}%`, width: `calc(${width}% - 2px)`, "--i": index } as CSSProperties}
          />
        ))}
      </div>
      <div className="relative mt-1.5 h-3.5 text-[11px] leading-none text-wt-text-muted tabular-nums" aria-hidden>
        {ticks.map((tick) => (
          <span key={tick.minutes} className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
            style={{ left: `${tick.left}%` }}>
            {tickLabel(tick.minutes)}
          </span>
        ))}
      </div>
    </div>
  );
}
