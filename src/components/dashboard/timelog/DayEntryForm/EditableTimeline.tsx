"use client";

import { useId, useRef } from "react";
import { GripVertical } from "lucide-react";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import { useTimelineDrag } from "@/hooks/timelog/useTimelineDrag";
import { cn } from "@/lib/utils";
import { buildDayTimeline, minutesOf, timeAt } from "@/utils/timelog/dayTimeline";
import { formatTimeRange12 } from "@/utils/timelog/timeInput";
import type { DragStop } from "@/utils/timelog/timelineDrag";
import { TimelineBlocks, type TimelineEntry } from "../DayTimeline";
import { TimelineTrack } from "../TimelineTrack";

const COPY = ADD_TIME_COPY.form;
const EDITING_ID = -1;
const EDGE_CLASS = "absolute inset-y-0 w-4 cursor-ew-resize touch-none after:absolute after:inset-y-2.5 after:w-0.5 after:rounded-full after:bg-wt-brand-text/80";

type Props = {
  start: string;
  end: string;
  others: TimelineEntry[];
  maxEntryHours: number;
  /** Over the limit or over another entry. */
  wrong: boolean;
  onChange: (start: string, end: string) => void;
  onStop: (stop: DragStop) => void;
};

/** The day with this entry on it: drag it to move, pull an edge to change its length, or use the arrow keys. */
export function EditableTimeline({ start, end, others, maxEntryHours, wrong, onChange, onStop }: Props) {
  const hintId = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const range = minutesOf({ start_time: start, end_time: end });
  const mine = { id: EDITING_ID, start_time: start, end_time: end };
  const natural = buildDayTimeline([...others, mine]);
  const drag = useTimelineDrag({
    trackRef, range, window: natural.window,
    others: others.flatMap((other) => minutesOf(other) ?? []),
    maxLength: maxEntryHours * 60,
    onChange: (next) => onChange(timeAt(next.start), timeAt(next.end)),
    onStop,
  });
  const { blocks, ticks } = buildDayTimeline<TimelineEntry | typeof mine>([...others, mine], drag.frozenWindow ?? undefined);
  const block = blocks.find(({ entry }) => entry.id === EDITING_ID);
  const pullLeft = drag.mode === "start" ? drag.give : 0;
  const pullRight = drag.mode === "end" ? drag.give : 0;

  return (
    <div role="group" aria-label={ADD_TIME_COPY.day.timeline}>
      <TimelineTrack ticks={ticks} trackRef={trackRef} className="h-11">
        <TimelineBlocks blocks={blocks.filter((b): b is typeof b & { entry: TimelineEntry } => b.entry.id !== EDITING_ID)} />
        {block && range ? (
          <div
            role="slider"
            tabIndex={0}
            aria-label={COPY.timelineEntry}
            aria-describedby={hintId}
            aria-valuemin={0}
            aria-valuemax={24 * 60}
            aria-valuenow={range.start}
            aria-valuetext={formatTimeRange12(start, end) ?? ""}
            data-dragging={drag.mode ?? undefined}
            onKeyDown={drag.onKeyDown}
            {...drag.grabProps("move")}
            className={cn(
              "wt-timeline-edit absolute inset-y-1 z-10 flex cursor-grab touch-none items-center justify-center rounded-md text-wt-brand-text/80 ring-2 ring-wt-surface-1 outline-none select-none",
              "focus-visible:ring-wt-brand focus-visible:ring-offset-2 data-dragging:cursor-grabbing",
              wrong ? "bg-wt-danger-solid" : "bg-wt-brand")}
            style={{ left: `calc(${block.left}% + ${pullLeft}px)`, width: `calc(${block.width}% + ${pullRight - pullLeft}px)` }}
          >
            <span {...drag.grabProps("start")} className={cn(EDGE_CLASS, "-left-2 after:right-1")} data-edge="start" />
            {block.width > 6 ? <GripVertical className="size-3.5 rotate-90" aria-hidden /> : null}
            <span {...drag.grabProps("end")} className={cn(EDGE_CLASS, "-right-2 after:left-1")} data-edge="end" />
          </div>
        ) : null}
      </TimelineTrack>
      <p id={hintId} className="sr-only">{COPY.timelineKeys}</p>
    </div>
  );
}
