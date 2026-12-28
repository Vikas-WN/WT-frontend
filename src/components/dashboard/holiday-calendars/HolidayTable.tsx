import { Fragment, useMemo } from "react";

import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { DAY_KIND } from "@/constants/dayKinds";
import { HOLIDAY_MONTH_COPY, HOLIDAY_PAGE_COPY } from "@/constants/holidayCalendarView";
import { cn } from "@/lib/utils";
import type { HolidayCalendarRow } from "@/utils/holidayCalendarTable";
import { holidayRowsByMonth } from "@/utils/holidayRows";
import { isOptionalRow } from "@/utils/holidayYearCalendar";

const COLUMNS = Object.values(HOLIDAY_PAGE_COPY.columns);

function typeText(row: HolidayCalendarRow): string {
  if (!isOptionalRow(row)) return HOLIDAY_MONTH_COPY.mandatory;
  const note = row.optional.trim();
  return /^optional/i.test(note) ? note : `${HOLIDAY_MONTH_COPY.optional} · ${note}`;
}

/** The year as a table, a section per month. */
export function HolidayTable({ rows, year }: { rows: readonly HolidayCalendarRow[]; year: number }) {
  const months = useMemo(() => holidayRowsByMonth(rows, year), [rows, year]);
  return (
    <div className="overflow-x-auto">
      <WtTable>
        <TableHeader>
          <TableRow className="hover:bg-transparent">{COLUMNS.map((label) => <TableHead key={label}>{label}</TableHead>)}</TableRow>
        </TableHeader>
        <TableBody>
          {months.map((month) => (
            <Fragment key={month.title}>
              <TableRow className="hover:bg-transparent">
                <TableHead scope="colgroup" colSpan={COLUMNS.length} className="bg-wt-surface-2 text-xs text-wt-text-muted">{month.title}</TableHead>
              </TableRow>
              {month.rows.map((row, index) => (
                <TableRow key={`${row.date}|${row.holiday}|${index}`}>
                  <TableCell className="whitespace-nowrap tabular-nums">{row.date || "—"}</TableCell>
                  <TableCell className="whitespace-nowrap text-wt-text-muted">{row.day || "—"}</TableCell>
                  <TableCell className="font-medium text-wt-text">{row.holiday || "—"}</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1.5">
                      <span className={cn("size-2 shrink-0 rounded-full", (isOptionalRow(row) ? DAY_KIND.optionalHoliday : DAY_KIND.holiday).dot)} aria-hidden />
                      {typeText(row)}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </Fragment>
          ))}
        </TableBody>
      </WtTable>
    </div>
  );
}
