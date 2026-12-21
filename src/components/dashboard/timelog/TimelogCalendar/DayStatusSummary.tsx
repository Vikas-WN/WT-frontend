import type { CalendarDayInfo } from "@/hooks/timelog/useDayTimelog.types";
import { TIMELOG_CALENDAR_COPY } from "@/constants/nonWorkingDay";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * What a calendar day holds, by status: approved hours in green, hours still waiting for a manager in indigo (the
 * colour of the "Submitted" badge), drafts in amber. A day can show more than one line.
 */
export function DayStatusSummary({ day }: { day: CalendarDayInfo }) {
  if (!day.entryCount && !day.draftCount) return null;
  return (
    <div className="mt-1 flex flex-col gap-0.5">
      {day.approvedCount > 0 && (
        <span
          title={plural(day.approvedCount, "approved entry", "approved entries")}
          className="w-fit rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-xs leading-tight font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
          {day.approvedHours}h {TIMELOG_CALENDAR_COPY.approved}
        </span>
      )}
      {day.pendingCount > 0 && (
        <span
          title={plural(day.pendingCount, "entry", "entries") + " " + TIMELOG_CALENDAR_COPY.pendingTitle}
          className="w-fit rounded-md bg-indigo-500/15 px-1.5 py-0.5 text-xs leading-tight font-semibold tabular-nums text-indigo-700 dark:text-indigo-300">
          {day.pendingHours}h {TIMELOG_CALENDAR_COPY.pending}
        </span>
      )}
      {day.entryCount > 0 && (
        <span className="text-xs leading-tight font-medium text-wt-text-muted">
          {plural(day.entryCount, "entry", "entries")}
        </span>
      )}
      {day.draftCount > 0 && (
        <span className="text-xs leading-tight font-semibold text-amber-700 dark:text-amber-400">
          {plural(day.draftCount, "draft", "drafts")}
        </span>
      )}
    </div>
  );
}
