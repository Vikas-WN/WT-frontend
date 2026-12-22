import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { buildDayTimeline, type TimedEntry, type TimelineBlock } from "@/utils/timelog/dayTimeline";
import { TimelineTrack } from "./TimelineTrack";

export type TimelineEntry = TimedEntry & {
  label: string;
  tone: "approved" | "submitted" | "draft" | "rejected";
  /** Set right after a submit: the colour this entry changes from. */
  waveFrom?: "draft" | "rejected";
};

const TONE_CLASS: Record<TimelineEntry["tone"], string> = {
  approved: "bg-emerald-500",
  submitted: "bg-indigo-500",
  draft: "bg-amber-400",
  rejected: "bg-rose-400/60",
};

export function TimelineBlocks({ blocks }: { blocks: TimelineBlock<TimelineEntry>[] }) {
  return blocks.map(({ entry, left, width }, index) => (
    <span
      key={entry.id}
      title={entry.label}
      data-wave={entry.waveFrom}
      className={cn("wt-timeline-block absolute inset-y-1 rounded-md", TONE_CLASS[entry.tone])}
      style={{ left: `${left}%`, width: `calc(${width}% - 2px)`, "--i": index } as CSSProperties}
    />
  ));
}

/** The day drawn as one track, with each entry where it happened. The list below it carries the same facts as text. */
export function DayTimeline({ entries, label }: { entries: TimelineEntry[]; label: string }) {
  const { blocks, ticks } = buildDayTimeline(entries);
  return (
    <div role="img" aria-label={`${label}: ${blocks.map(({ entry }) => entry.label).join(", ") || "–"}`}>
      <TimelineTrack ticks={ticks} className="h-7 overflow-hidden"><TimelineBlocks blocks={blocks} /></TimelineTrack>
    </div>
  );
}
