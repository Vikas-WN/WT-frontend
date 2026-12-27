import type { ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";
import type { TimelineTick } from "@/utils/timelog/dayTimeline";
import { formatTime12 } from "@/utils/timelog/timeInput";

const tickLabel = (minutes: number) =>
  formatTime12(`${String(Math.floor(minutes / 60)).padStart(2, "0")}:00`).replace(":00", "");

type Props = { ticks: TimelineTick[]; trackRef?: Ref<HTMLDivElement>; className?: string; children: ReactNode };

/** The empty day: a track with hour marks. Its children are placed on it. */
export function TimelineTrack({ ticks, trackRef, className, children }: Props) {
  return (
    <>
      <div ref={trackRef} className={cn("relative rounded-lg bg-wt-surface-3/70", className)}>
        {ticks.map((tick) => (
          <span key={tick.minutes} className="absolute inset-y-0 w-px bg-wt-border" style={{ left: `${tick.left}%` }} />
        ))}
        {children}
      </div>
      <div className="relative mt-1.5 h-3.5 text-[11px] leading-none text-wt-text-muted tabular-nums" aria-hidden>
        {ticks.map((tick) => (
          <span key={tick.minutes} className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
            style={{ left: `${tick.left}%` }}>
            {tickLabel(tick.minutes)}
          </span>
        ))}
      </div>
    </>
  );
}
