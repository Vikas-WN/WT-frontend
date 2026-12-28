"use client";

import { useMemo, useState, type ReactNode } from "react";

import { HolidayTable } from "@/components/dashboard/holiday-calendars/HolidayTable";
import { HolidayYearCalendar } from "@/components/dashboard/holiday-calendars/HolidayYearCalendar";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button } from "@/components/ui/button";
import { HOLIDAY_MONTH_COPY, HOLIDAY_PAGE_COPY as COPY, HOLIDAY_VIEW_COPY, type HolidayViewMode } from "@/constants/holidayCalendarView";
import type { HolidayYear } from "@/hooks/holiday-calendars/useHolidayYear";
import type { HolidayCalendarRow } from "@/utils/holidayCalendarTable";
import { nextHolidayInYear } from "@/utils/holidayRows";

const VIEWS = [
  { value: "calendar", label: HOLIDAY_VIEW_COPY.calendar },
  { value: "table", label: HOLIDAY_VIEW_COPY.table },
] as const;

type HolidayWorkspaceProps = {
  holidays: HolidayYear;
  rows: HolidayCalendarRow[];
  /** What a person can do when the year has no calendar yet. */
  emptyHint: string;
  /** A quiet line under the toolbar. */
  note?: ReactNode;
};

/** One year of holidays as a calendar or a table: the same work area for everyone and for HR. */
export function HolidayWorkspace({ holidays, rows, emptyHint, note }: HolidayWorkspaceProps) {
  const { year, status } = holidays;
  const yearNumber = Number(year);
  const today = useMemo(() => new Date(), []);
  // UI state: how the year is shown, and the month looked at. The month belongs to its year, so another year starts afresh.
  const [view, setView] = useState<HolidayViewMode>("calendar");
  const [picked, setPicked] = useState({ year, month: today.getMonth() });
  const month = picked.year === year ? picked.month : yearNumber === today.getFullYear() ? today.getMonth() : 0;
  const next = useMemo(() => nextHolidayInYear(rows, yearNumber, today), [rows, yearNumber, today]);
  const setMonth = (value: number) => setPicked({ year, month: value });

  return (
    <section className="wt-list-workspace" aria-label={COPY.workspace} aria-busy={status === "loading"}>
      <div className="wt-list-toolbar flex flex-wrap items-center justify-between gap-2">
        <ToolbarFilterSelect id="holiday-year" label={COPY.year} value={year} onChange={holidays.setYear} options={holidays.years} digitsOnly className="w-28 min-w-28" />
        <SegmentedTabs label={HOLIDAY_VIEW_COPY.viewLabel} value={view} onChange={(value) => setView(value as HolidayViewMode)} options={VIEWS} />
      </div>
      {note ? <p className="border-b border-wt-border px-4 py-2 text-xs text-wt-text-muted [overflow-wrap:anywhere]">{note}</p> : null}
      {next && status === "ready" ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-wt-border px-4 py-2 text-sm">
          <p className="min-w-0 text-wt-text-muted">
            {COPY.next}: <span className="font-medium text-wt-text">{next.name}</span>, {next.when} ({next.date}){next.optional && next.optional !== "—" ? ` · ${HOLIDAY_MONTH_COPY.optional}` : ""}
          </p>
          {view !== "calendar" || month !== next.month ? <Button variant="link" size="sm" onClick={() => { setView("calendar"); setMonth(next.month); }}>{COPY.showNext}</Button> : null}
        </div>
      ) : null}
      {status === "loading" ? (
        <div role="status" aria-label={COPY.loading}><TableRowsSkeleton rows={7} columns={4} /></div>
      ) : status === "failed" ? (
        <EmptyState title={COPY.failed} description={COPY.failedHint} action={<Button variant="outline" onClick={holidays.retry}>{COPY.retry}</Button>} />
      ) : status === "missing" ? (
        <EmptyState title={COPY.empty(year)} description={emptyHint} />
      ) : rows.length === 0 ? (
        <EmptyState title={COPY.none(year)} description={COPY.noneHint} />
      ) : view === "calendar" ? (
        <HolidayYearCalendar rows={rows} year={yearNumber} month={month} onMonthChange={setMonth} />
      ) : (
        <HolidayTable rows={rows} year={yearNumber} />
      )}
    </section>
  );
}
