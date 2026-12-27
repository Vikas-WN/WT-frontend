import type { CSSProperties } from "react";
import { TIMELOG_CALENDAR_COPY as COPY } from "@/constants/nonWorkingDay";
import type { CalendarDayInfo } from "@/hooks/timelog/useDayTimelog.types";
import { cn } from "@/lib/utils";
import { formatDuration } from "@/utils/timelog/entryTimes";
import { LEAVE_DAY_LABEL } from "@/utils/timelog/leaveDays";
import { fillShares } from "@/utils/timelog/weekProgress";
import { calendarCellClass } from "./calendarCellTone";
import { DayStatusSummary } from "./DayStatusSummary";

type Props = {
  day: CalendarDayInfo;
  index: number;
  selected: boolean;
  /** This day was just submitted. */
  waving: boolean;
  onSelect: (day: CalendarDayInfo) => void;
};

const TAG_CLASS = "line-clamp-2 w-fit max-w-full rounded-md px-1 py-0.5 @min-[5.25rem]:px-1.5 text-left text-[11px] leading-tight font-semibold break-words";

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

export function CalendarDayCell({ day, index, selected, waving, onSelect }: Props) {
  const shares = fillShares(day, day.usualHours);
  const showWfh = day.wfh && day.leave?.label !== LEAVE_DAY_LABEL;
  return (
    <button
      type="button"
      aria-label={describe(day)}
      data-wave={waving || undefined}
      aria-pressed={selected}
      aria-current={day.isToday ? "date" : undefined}
      aria-disabled={day.isFuture || undefined}
      onClick={() => onSelect(day)}
      style={{ "--i": (index % 7) + Math.floor(index / 7) } as CSSProperties}
      className={cn(
        "wt-cal-cell @container relative flex min-h-16 min-w-0 flex-col items-stretch gap-1 overflow-hidden rounded-xl border p-1.5 pb-2.5 text-left sm:min-h-[5.5rem] sm:p-2 sm:pb-3",
        "transition-[background-color,border-color,box-shadow] duration-[var(--wt-duration)] ease-[var(--wt-ease)]",
        "focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)] focus-visible:outline-none",
        !day.isCurrentMonth && "opacity-40",
        calendarCellClass(day, selected)
      )}
    >
      <span className={cn("flex h-6 shrink-0 items-center text-sm leading-none font-medium tabular-nums",
        day.isToday ? "w-6 justify-center rounded-full bg-[var(--wt-brand)] font-semibold text-[var(--wt-brand-text)]" : "text-wt-text")}>
        {day.day}
      </span>
      {day.holiday ? (
        <span title={day.holiday.optional ? `${COPY.optionalHoliday}: ${day.holiday.name}` : day.holiday.name}
          className={cn(TAG_CLASS, "max-sm:h-1.5 max-sm:w-4 max-sm:overflow-hidden max-sm:p-0 max-sm:text-transparent",
            day.holiday.optional
              ? "border border-dashed border-amber-500/50 text-amber-800 dark:text-amber-300"
              : "bg-rose-600 text-white")}>
          {day.holiday.optional ? `${COPY.optionalPrefix} ${day.holiday.name}` : day.holiday.name}
        </span>
      ) : null}
      {day.leave ? (
        <span className={cn(TAG_CLASS, "bg-sky-500/15 text-sky-800 dark:text-sky-300", "max-sm:h-1.5 max-sm:w-4 max-sm:overflow-hidden max-sm:bg-sky-500 max-sm:p-0 max-sm:text-transparent")}>
          {day.leave.label}
        </span>
      ) : null}
      {showWfh ? <span className="text-[11px] leading-tight font-semibold text-violet-700 dark:text-violet-300">{COPY.wfh}{!day.isFuture && !day.entryCount ? COPY.wfhNothing : ""}</span> : null}
      <DayStatusSummary day={day} />
      <span className="absolute inset-x-0 bottom-0 flex h-1" aria-hidden>
        <span className="wt-fill-w bg-emerald-500" style={{ width: `${shares.approved}%` }} />
        <span className="wt-fill-w bg-indigo-500" style={{ width: `${shares.pending}%` }} />
        <span className="wt-fill-w bg-amber-400" style={{ width: `${shares.draft}%` }} />
      </span>
    </button>
  );
}
