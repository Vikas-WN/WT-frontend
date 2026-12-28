import { DAY_KIND } from "@/constants/dayKinds";
import { TIMELOG_CALENDAR_COPY as COPY } from "@/constants/nonWorkingDay";
import type { CalendarDayInfo } from "@/hooks/timelog/useDayTimelog.types";
import { cn } from "@/lib/utils";
import { formatDuration } from "@/utils/timelog/entryTimes";
import { LEAVE_DAY_LABEL } from "@/utils/timelog/leaveDays";
import { calendarCellClass } from "./calendarCellTone";
import { DayStatusSummary } from "./DayStatusSummary";

type Props = {
  day: CalendarDayInfo;
  selected: boolean;
  /** The one day Tab lands on; the arrow keys walk from there. */
  tabStop: boolean;
  onSelect: (day: CalendarDayInfo) => void;
};

/** On a phone the cell is too narrow for a name, so the tag becomes a mark; the week strip and the day itself name it. */
const TAG_CLASS = "line-clamp-2 w-fit max-w-full rounded px-1.5 py-0.5 text-2xs leading-tight font-medium break-words max-sm:h-1.5 max-sm:w-4 max-sm:overflow-hidden max-sm:p-0 max-sm:text-transparent";

/** Everything the cell shows by colour or icon, in words. */
function describe(day: CalendarDayInfo): string {
  const holiday = day.holiday ? (day.holiday.optional ? `${COPY.optionalPrefix} ${day.holiday.name}` : day.holiday.name) : "";
  const hours = (value: number, word: string) => (value ? `${formatDuration(value)} ${word}` : "");
  return [
    day.date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }),
    holiday,
    day.leave?.label ?? "",
    day.wfh ? COPY.wfh : "",
    hours(day.approvedHours, COPY.approved),
    hours(day.pendingHours, COPY.pending),
    hours(day.draftHours, COPY.draft),
    day.rejectedCount ? `${day.rejectedCount} ${COPY.rejected}` : "",
  ].filter(Boolean).join(", ");
}

export function CalendarDayCell({ day, selected, tabStop, onSelect }: Props) {
  const showWfh = day.wfh && day.leave?.label !== LEAVE_DAY_LABEL;
  return (
    <button
      type="button"
      data-day={day.dateKey}
      tabIndex={tabStop ? 0 : -1}
      aria-label={describe(day)}
      aria-pressed={selected}
      aria-current={day.isToday ? "date" : undefined}
      aria-disabled={day.isFuture || undefined}
      onClick={() => onSelect(day)}
      className={cn(
        "@container relative flex min-h-16 min-w-0 cursor-pointer flex-col items-stretch gap-1 overflow-hidden p-1 text-left sm:min-h-[5.75rem] sm:p-2",
        "transition-colors duration-[var(--wt-duration-fast)] outline-none focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-wt-brand",
        calendarCellClass(day, selected)
      )}
    >
      <span className={cn("flex h-6 shrink-0 items-center text-sm leading-none tabular-nums",
        day.isToday ? "w-6 justify-center rounded-full bg-wt-brand font-semibold text-wt-brand-text"
          : !day.isCurrentMonth || day.isFuture ? "text-wt-text-faint" : "font-medium text-wt-text")}>
        {day.day}
      </span>
      {day.holiday ? (
        <span title={day.holiday.optional ? `${COPY.optionalHoliday}: ${day.holiday.name}` : day.holiday.name}
          className={cn(TAG_CLASS, day.holiday.optional ? DAY_KIND.optionalHoliday.chip : "bg-wt-accent text-wt-surface-1")}>
          {day.holiday.optional ? `${COPY.optionalPrefix} ${day.holiday.name}` : day.holiday.name}
        </span>
      ) : null}
      {day.leave ? <span className={cn(TAG_CLASS, "bg-wt-info text-wt-surface-1")}>{day.leave.label}</span> : null}
      {showWfh ? <span className={cn(TAG_CLASS, DAY_KIND.wfh.chip, "max-sm:bg-wt-text-faint")}>{COPY.wfh}{!day.isFuture && !day.entryCount ? COPY.wfhNothing : ""}</span> : null}
      <DayStatusSummary day={day} />
    </button>
  );
}
