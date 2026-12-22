"use client";

import { useState } from "react";
import { showErrorToast } from "@/lib/toast";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import { DAYS_OF_WEEK } from "@/hooks/timelog/useDayTimelog";
import type { CalendarDayInfo } from "@/hooks/timelog/useDayTimelog.types";
import { trimWeeks } from "@/utils/timelog/weekProgress";
import { CalendarDayCell } from "./CalendarDayCell";
import { CalendarHeader } from "./CalendarHeader";
import type { TimelogCalendarProps } from "./TimelogCalendar.types";

const COPY = ADD_TIME_COPY.calendar;

const LEGEND = [
  { label: COPY.legend.approved, dot: "bg-emerald-500" },
  { label: COPY.legend.pending, dot: "bg-indigo-500" },
  { label: COPY.legend.draft, dot: "bg-amber-400" },
  { label: COPY.legend.holiday, dot: "bg-rose-600" },
  { label: COPY.legend.leave, dot: "bg-sky-500" },
] as const;

export function TimelogCalendar({ calendar, selectedDate, waveDate, loading, onSelectDate, ...header }: TimelogCalendarProps) {
  const position = calendar.year * 12 + calendar.month;
  // UI state: the month shown before this one, so the new month slides in from the side it was reached from.
  const [slide, setSlide] = useState<{ at: number; from: "none" | "left" | "right" }>({ at: position, from: "none" });
  if (slide.at !== position) setSlide({ at: position, from: position > slide.at ? "right" : "left" });

  const handleSelect = (day: CalendarDayInfo) => {
    if (day.isFuture) showErrorToast(COPY.futureError);
    else onSelectDate(day.dateKey);
  };

  return (
    <div className="w-full">
      <CalendarHeader {...header} />
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5" aria-hidden>
        {DAYS_OF_WEEK.map((name) => (
          <div key={name} className="py-2 text-center text-xs font-medium text-wt-text-muted">{name}</div>
        ))}
      </div>
      <div key={position} data-from={slide.from} aria-busy={loading} className="wt-cal-month grid grid-cols-7 gap-1 sm:gap-1.5">
        {trimWeeks(calendar.days).map((day, index) => (
          <CalendarDayCell key={day.dateKey} day={day} index={index} selected={selectedDate === day.dateKey}
            waving={waveDate === day.dateKey} onSelect={handleSelect} />
        ))}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-wt-text-muted">
        {LEGEND.map(({ label, dot }) => (
          <li key={label} className="flex items-center gap-1.5"><span className={`size-2 rounded-full ${dot}`} aria-hidden />{label}</li>
        ))}
      </ul>
    </div>
  );
}
