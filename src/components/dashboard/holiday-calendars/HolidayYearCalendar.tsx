"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo } from "react";

import { HolidayMonthGrid } from "@/components/dashboard/holiday-calendars/HolidayMonthGrid";
import { HolidayMonthList } from "@/components/dashboard/holiday-calendars/HolidayMonthList";
import { Button } from "@/components/ui/button";
import { DAY_KIND } from "@/constants/dayKinds";
import { HOLIDAY_MONTH_COPY, HOLIDAY_MONTH_NAMES, HOLIDAY_VIEW_COPY } from "@/constants/holidayCalendarView";
import { cn } from "@/lib/utils";
import { parseHolidayCalendarDate, type HolidayCalendarRow } from "@/utils/holidayCalendarTable";
import { buildYearCalendar } from "@/utils/holidayYearCalendar";

const LEGEND = [
  { label: HOLIDAY_VIEW_COPY.legendMandatory, dot: DAY_KIND.holiday.dot },
  { label: HOLIDAY_VIEW_COPY.legendOptional, dot: DAY_KIND.optionalHoliday.dot },
] as const;

function MonthStrip({ counts, selected, onSelect }: { counts: number[]; selected: number; onSelect: (month: number) => void }) {
  return (
    <div className="grid grid-cols-6 gap-1 border-b border-wt-border p-2 md:grid-cols-12" role="group" aria-label={HOLIDAY_MONTH_COPY.monthsLabel}>
      {HOLIDAY_MONTH_NAMES.map((name, month) => (
        <Button key={name} type="button" variant="ghost" size="sm" aria-pressed={month === selected} aria-label={HOLIDAY_MONTH_COPY.monthLabel(name, counts[month])} onClick={() => onSelect(month)} className={cn("px-1", month === selected && "bg-wt-brand-soft text-wt-brand hover:bg-wt-brand-soft hover:text-wt-brand")}>
          {name.slice(0, 3)}
          {counts[month] > 0 ? <span className="text-xs text-wt-text-muted tabular-nums">{counts[month]}</span> : null}
        </Button>
      ))}
    </div>
  );
}

/** The holiday calendar, one month at a time. Shared by the HR and employee holiday pages. */
export function HolidayYearCalendar({ rows, year, month, onMonthChange }: { rows: readonly HolidayCalendarRow[]; year: number; month: number; onMonthChange: (month: number) => void }) {
  const calendar = useMemo(() => buildYearCalendar(rows, year, parseHolidayCalendarDate), [rows, year]);
  const today = useMemo(() => new Date(), []);
  const currentMonth = today.getFullYear() === year ? today.getMonth() : null;
  const data = calendar.months[month];
  return (
    <div>
      <MonthStrip counts={calendar.months.map((m) => m.holidays.length)} selected={month} onSelect={onMonthChange} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-wt-border px-3 py-2">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" disabled={month === 0} onClick={() => onMonthChange(month - 1)} aria-label={HOLIDAY_MONTH_COPY.prev}><ChevronLeft aria-hidden /></Button>
          <h2 className="min-w-36 text-center text-base font-semibold text-wt-text" aria-live="polite">{HOLIDAY_MONTH_NAMES[month]} {year}</h2>
          <Button variant="ghost" size="icon-sm" disabled={month === 11} onClick={() => onMonthChange(month + 1)} aria-label={HOLIDAY_MONTH_COPY.next}><ChevronRight aria-hidden /></Button>
          {currentMonth !== null && month !== currentMonth ? <Button variant="outline" size="sm" onClick={() => onMonthChange(currentMonth)}>{HOLIDAY_MONTH_COPY.thisMonth}</Button> : null}
        </div>
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-wt-text-muted sm:ml-auto" aria-label={HOLIDAY_VIEW_COPY.legend}>
          {LEGEND.map(({ label, dot }) => <li key={label} className="flex items-center gap-1.5"><span className={cn("size-2 rounded-full", dot)} aria-hidden />{label}</li>)}
        </ul>
      </div>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_18rem]">
        <HolidayMonthGrid data={data} year={year} today={today} />
        <div className="border-wt-border max-lg:border-t lg:border-l"><HolidayMonthList data={data} /></div>
      </div>
      <p className="border-t border-wt-border px-4 py-2 text-xs text-wt-text-muted">
        {HOLIDAY_VIEW_COPY.summary(calendar.mandatory + calendar.optional, calendar.mandatory, calendar.optional)}
        {calendar.unreadable > 0 ? ` · ${HOLIDAY_VIEW_COPY.unreadable(calendar.unreadable)}` : null}
      </p>
    </div>
  );
}
