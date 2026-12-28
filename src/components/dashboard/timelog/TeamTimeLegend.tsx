import { TEAM_CALENDAR_COPY as COPY, TEAM_CALENDAR_KINDS, TEAM_CALENDAR_PENDING_CLASS } from "@/constants/teamTimeCalendar";
import { cn } from "@/lib/utils";
import type { TeamCalendarHoliday, TeamCalendarView } from "@/utils/timelog/teamCalendar";

const KEY = [
  ...TEAM_CALENDAR_KINDS.filter(({ kind }) => kind !== "future" && kind !== "weekend").map(({ label, className }) => ({ label, className })),
  { label: COPY.pendingLegend, className: TEAM_CALENDAR_PENDING_CLASS },
];
const shortDate = (day: string) => new Date(`${day}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** The holidays of the period by name, then what each colour stands for. */
export function TeamTimeLegend({ holidays, view }: { holidays: TeamCalendarHoliday[]; view: TeamCalendarView }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-wt-border px-4 py-2 text-xs text-wt-text-muted">
      <p>
        {holidays.length ? <><span className="font-medium text-wt-accent">{COPY.holidaysHeading[view]}:</span>{" "}
          {holidays.map((h) => `${shortDate(h.date)} ${h.name}${h.is_optional ? ` (${COPY.optionalSuffix})` : ""}`).join(" · ")}</> : COPY.noHolidays[view]}
      </p>
      <ul aria-label={COPY.legendLabel} className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:ml-auto">
        {KEY.map(({ label, className }) => (
          <li key={label} className="flex items-center gap-1.5"><span className={cn("size-3 rounded-sm border border-current", className)} aria-hidden />{label}</li>
        ))}
      </ul>
    </div>
  );
}
