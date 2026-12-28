import { HOME_LEAVE_CARD as COPY, LEAVE_COLORS } from "@/constants/homeLeaveCard";
import { formatBalanceDays } from "@/utils/leaveRequestDisplay";
import type { LeaveYearView } from "@/utils/home/leaveYear";

const RADIUS = 42;
const days = (value: number) => formatBalanceDays(value).amount;

/** The year as a ring: used, pending, and the rest available. The number in the middle is what can still be taken. */
export function LeaveRing({ view }: { view: LeaveYearView }) {
  const left = view.state === "unset" ? COPY.unknown : days(view.left);
  // pathLength 100: a dash is a share in percent.
  const arc = { cx: 50, cy: 50, r: RADIUS, fill: "none", strokeWidth: 10, pathLength: 100 } as const;
  return (
    <div role="img" aria-label={COPY.ring(left, days(view.used), days(view.total))} className="relative size-28 shrink-0">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
        <circle {...arc} className={LEAVE_COLORS.left.ring} />
        {view.usedShare > 0 ? <circle {...arc} className={LEAVE_COLORS.used.ring} strokeDasharray={`${view.usedShare} 100`} /> : null}
        {view.waitingShare > 0 ? <circle {...arc} className={LEAVE_COLORS.waiting.ring} strokeDasharray={`${view.waitingShare} 100`} strokeDashoffset={-view.usedShare} /> : null}
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden>
        <span className="text-2xl font-semibold leading-none tabular-nums text-wt-text">{left}</span>
        <span className="mt-1 text-2xs text-wt-text-muted">{COPY.available}</span>
      </span>
    </div>
  );
}
