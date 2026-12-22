"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchableSelectCombobox } from "@/components/dashboard/ui/SearchableSelectCombobox";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import { MONTH_NAMES, useCalendarRange } from "@/hooks/timelog/useCalendarRange";
import type { TimelogCalendarProps } from "./TimelogCalendar.types";

const COPY = ADD_TIME_COPY.calendar;

type Props = Pick<TimelogCalendarProps, "viewYear" | "viewMonth" | "doj" | "onNavigate" | "onGoToToday" | "onGoToMonth">;

export function CalendarHeader({ viewYear, viewMonth, doj, onNavigate, onGoToToday, onGoToMonth }: Props) {
  const range = useCalendarRange(viewYear, viewMonth, doj);
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon-sm" type="button" disabled={!range.canGoPrevious} onClick={() => onNavigate(-1)} aria-label={COPY.previous}>
          <ChevronLeft className="size-4" aria-hidden />
        </Button>
        <h3 key={`${viewYear}-${viewMonth}`} aria-live="polite"
          className="wt-fade-up min-w-[9.5rem] text-center font-[family-name:var(--font-brand)] text-lg font-semibold tracking-tight text-wt-text">
          {MONTH_NAMES[viewMonth]} <span className="text-wt-text-muted">{viewYear}</span>
        </h3>
        <Button variant="ghost" size="icon-sm" type="button" disabled={!range.canGoNext} onClick={() => onNavigate(1)} aria-label={COPY.next}>
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <SearchableSelectCombobox
          className="w-32"
          value={String(viewMonth)}
          onChange={(value) => { if (value.trim()) onGoToMonth(viewYear, Number(value)); }}
          options={range.monthOptions}
          aria-label={COPY.month}
          showChevron
          clearSelectionOnEmptyInput={false}
        />
        <SearchableSelectCombobox
          className="w-24"
          value={String(viewYear)}
          onChange={(value) => { if (value.trim()) onGoToMonth(Number(value), viewMonth); }}
          options={range.yearOptions}
          aria-label={COPY.year}
          showChevron
          clearSelectionOnEmptyInput={false}
        />
        <Button variant="outline" size="sm" type="button" onClick={onGoToToday}>{COPY.today}</Button>
      </div>
    </div>
  );
}
