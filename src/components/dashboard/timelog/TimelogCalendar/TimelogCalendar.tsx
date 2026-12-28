"use client";

import { useState } from "react";
import { showErrorToast } from "@/lib/toast";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import { DAY_KIND } from "@/constants/dayKinds";
import { DAYS_OF_WEEK } from "@/hooks/timelog/useDayTimelog";
import type { CalendarDayInfo } from "@/hooks/timelog/useDayTimelog.types";
import { onCalendarKeyDown } from "@/utils/timelog/calendarKeys";
import { trimWeeks } from "@/utils/timelog/weekProgress";
import { CalendarDayCell } from "./CalendarDayCell";
import { CalendarHeader } from "./CalendarHeader";
import type { TimelogCalendarProps } from "./TimelogCalendar.types";

const COPY = ADD_TIME_COPY.calendar;

const LEGEND = [
  { label: COPY.legend.approved, dot: "bg-wt-success-solid" },
  { label: COPY.legend.pending, dot: "bg-wt-brand" },
  { label: COPY.legend.draft, dot: "bg-wt-warning-solid" },
  { label: COPY.legend.rejected, dot: "bg-wt-danger-solid" },
  { label: COPY.legend.holiday, dot: DAY_KIND.holiday.dot },
  { label: COPY.legend.optional, dot: DAY_KIND.optionalHoliday.dot },
  { label: COPY.legend.leave, dot: DAY_KIND.leave.dot },
  { label: COPY.legend.wfh, dot: DAY_KIND.wfh.dot },
] as const;

/** The month as one grid. Arrow keys walk the days, Enter opens one. */
export function TimelogCalendar({ calendar, selectedDate, loading, onSelectDate, ...header }: TimelogCalendarProps) {
  const position = calendar.year * 12 + calendar.month;
  // UI state: the month shown before this one, so the new month moves in from the side it was reached from.
  const [slide, setSlide] = useState<{ at: number; from: "none" | "left" | "right" }>({ at: position, from: "none" });
  if (slide.at !== position) setSlide({ at: position, from: position > slide.at ? "right" : "left" });

  const handleSelect = (day: CalendarDayInfo) => {
    if (day.isFuture) showErrorToast(COPY.futureError);
    else onSelectDate(day.dateKey);
  };
  const days = trimWeeks(calendar.days);
  const tabStop = days.some((day) => day.dateKey === selectedDate) ? selectedDate : days.find((day) => day.isCurrentMonth)?.dateKey;

  return (
    <section className="wt-list-workspace" aria-label={ADD_TIME_COPY.page.calendar}>
      <CalendarHeader {...header} />
      <div className="grid grid-cols-7 border-b border-wt-border" aria-hidden>
        {DAYS_OF_WEEK.map((name) => (
          <div key={name} className="px-1 py-1.5 text-xs font-medium text-wt-text-muted sm:px-2">{name}</div>
        ))}
      </div>
      <div className="overflow-hidden">
        <div key={position} data-from={slide.from} aria-busy={loading} onKeyDown={onCalendarKeyDown} role="group" aria-label={ADD_TIME_COPY.page.calendar}
          className="wt-cal-month grid grid-cols-7 gap-px bg-wt-border">
          {days.map((day) => (
            <CalendarDayCell key={day.dateKey} day={day} selected={selectedDate === day.dateKey} tabStop={day.dateKey === tabStop} onSelect={handleSelect} />
          ))}
        </div>
      </div>
      <ul aria-label={COPY.legendLabel} className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-wt-border px-3 py-2.5 text-xs text-wt-text-muted">
        {LEGEND.map(({ label, dot }) => (
          <li key={label} className="flex items-center gap-1.5"><span className={`size-2 rounded-full ${dot}`} aria-hidden />{label}</li>
        ))}
      </ul>
    </section>
  );
}
