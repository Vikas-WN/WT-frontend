"use client";

import { DAY_KIND } from "@/constants/dayKinds";
import { CALENDAR_WEEKDAYS, outKind } from "@/constants/whosOutCalendar";
import type { WhosOut } from "@/hooks/calendar/useWhosOut";
import { cn } from "@/lib/utils";
import { buildMonthCells, groupByKind, isWeekend, type CalendarOccurrence } from "@/utils/whosOutCalendar";

export interface CalendarHoliday {
  name: string;
  is_optional: boolean;
}

const orderOf = (type: string) => outKind(type).order;
const CELL = "min-h-16 min-w-0 border-b border-r border-wt-border sm:min-h-24";

function DayCell({ day, occurrences, holiday, today, selected, onSelect }: {
  day: string;
  occurrences: readonly CalendarOccurrence[];
  holiday?: CalendarHoliday;
  today: boolean;
  selected: boolean;
  onSelect: (day: string) => void;
}) {
  const date = new Date(`${day}T00:00:00`);
  const kinds = groupByKind(occurrences, orderOf);
  const holidayKind = holiday?.is_optional ? DAY_KIND.optionalHoliday : DAY_KIND.holiday;
  return (
    <button
      type="button"
      onClick={() => onSelect(day)}
      aria-pressed={selected}
      aria-label={[date.toDateString(), holiday?.name, ...kinds.map(({ type, items }) => outKind(type).summary(items.length))].filter(Boolean).join(", ")}
      className={cn(
        CELL,
        "flex flex-col gap-1 p-1.5 text-left transition-colors duration-150 hover:bg-wt-surface-3 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-wt-brand",
        isWeekend(day) && "bg-wt-surface-2",
        selected && "bg-wt-brand-soft ring-1 ring-inset ring-wt-brand hover:bg-wt-brand-soft"
      )}
    >
      <span className={cn("grid size-6 place-items-center rounded-md text-xs font-medium tabular-nums", today ? "bg-wt-brand text-wt-brand-text" : isWeekend(day) ? "text-wt-text-muted" : "text-wt-text")}>{date.getDate()}</span>
      <span className="flex w-full flex-col gap-1 max-sm:hidden">
        {holiday ? <span className={cn("truncate rounded-md px-1.5 py-0.5 text-xs font-medium", holidayKind.chip)} title={holiday.name}>{holiday.name}</span> : null}
        {kinds.map(({ type, items }) => <span key={type} className={cn("truncate rounded-md px-1.5 py-0.5 text-xs font-medium", outKind(type).chip)}>{outKind(type).summary(items.length)}</span>)}
      </span>
      {/* A phone's cell has room for dots only; the day's details below have the names. */}
      <span className="flex flex-wrap gap-1 px-1 sm:hidden" aria-hidden>
        {holiday ? <span className={cn("size-2 rounded-full", holidayKind.dot)} /> : null}
        {kinds.map(({ type }) => <span key={type} className={cn("size-2 rounded-full", outKind(type).dot)} />)}
      </span>
    </button>
  );
}

/** The month: who is out each day, coloured by kind, holidays, and a day to pick. */
export function WhosOutCalendar({ out, selectedDay, onSelectDay }: { out: WhosOut; selectedDay: string | null; onSelectDay: (day: string) => void }) {
  return (
    <div>
      <div className="grid grid-cols-7 border-b border-wt-border" aria-hidden>
        {CALENDAR_WEEKDAYS.map((name) => <div key={name} className="px-2 py-1.5 text-xs font-medium text-wt-text-muted">{name}</div>)}
      </div>
      <div className="-mb-px grid grid-cols-7 overflow-hidden [&>:nth-child(7n)]:border-r-0">
        {buildMonthCells(out.from, out.to).map((day, index) =>
          day ? (
            <DayCell key={day} day={day} occurrences={out.occByDay.get(day) ?? []} holiday={out.holidaysByDay.get(day)} today={day === out.todayIso} selected={day === selectedDay} onSelect={onSelectDay} />
          ) : (
            <div key={`blank-${index}`} className={cn(CELL, "bg-wt-surface-2")} aria-hidden />
          )
        )}
      </div>
    </div>
  );
}
