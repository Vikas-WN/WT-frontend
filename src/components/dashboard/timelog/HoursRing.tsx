import type { ReactNode } from "react";

const RADIUS = 42;

type Props = {
  /** Percent of the ring for submitted/approved hours and, after them, for drafts. */
  submitted: number;
  draft: number;
  complete: boolean;
  /** A submit is being played: the ring follows once the entries have changed. */
  waving?: boolean;
  children: ReactNode;
};

/** A day's hours as a ring: submitted time in brand colour (green once the day is complete), drafts in amber. */
export function HoursRing({ submitted, draft, complete, waving, children }: Props) {
  return (
    <div data-wave={waving || undefined} className="wt-hours-ring relative grid size-24 shrink-0 place-items-center">
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={RADIUS} className="fill-none stroke-wt-surface-3" strokeWidth="8" />
        <circle cx="50" cy="50" r={RADIUS} pathLength={100} strokeWidth="8"
          className="wt-hours-arc fill-none stroke-amber-400" strokeDasharray={`${submitted + draft} 100`} />
        <circle cx="50" cy="50" r={RADIUS} pathLength={100} strokeWidth="8"
          className={`wt-hours-arc fill-none ${complete ? "stroke-emerald-500" : "stroke-[var(--wt-brand)]"}`}
          strokeDasharray={`${submitted} 100`} />
      </svg>
      <div className="relative flex flex-col items-center leading-none">{children}</div>
    </div>
  );
}
