import { OVERWORK_COPY as COPY } from "@/constants/overwork";
import type { OverworkAlert } from "@/types/overwork";
import { overworkBarPercent } from "@/utils/overwork";

/** Hours per week as bars, with a mark at the weekly limit. */
export function OverworkWeeks({ alert }: { alert: OverworkAlert }) {
  return (
    <ul className="grid max-w-2xl gap-1" aria-label={COPY.chart(alert.employee_name)}>
      {alert.weeks.map((week) => (
        <li key={week.week_start} className="grid grid-cols-[8.5rem_1fr_3rem] items-center gap-3 text-xs text-wt-text-muted">
          <span>{COPY.week(week.week_start)}</span>
          <span className="relative h-2 rounded-xs bg-wt-surface-3" aria-hidden>
            <span className="absolute inset-y-0 left-0 rounded-xs bg-wt-warning-solid" style={{ width: `${overworkBarPercent(week.hours, alert)}%` }} />
            <span className="absolute -inset-y-1 w-0.5 bg-wt-text" style={{ left: `${overworkBarPercent(alert.limit_hours, alert)}%` }} />
          </span>
          <span className="text-right font-semibold tabular-nums text-wt-text">{COPY.hours(week.hours)}</span>
        </li>
      ))}
    </ul>
  );
}
