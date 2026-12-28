import { HOLIDAY_MONTH_COPY, HOLIDAY_MONTH_NAMES } from "@/constants/holidayCalendarView";
import { parseHolidayCalendarDate, upcomingHolidayRowsInYear, HOLIDAY_CALENDAR_COLUMNS, type HolidayCalendarRow } from "@/utils/holidayCalendarTable";
import { downloadCsvFile } from "@/utils/parseSpreadsheetFile";

export interface HolidayMonthRows {
  title: string;
  rows: HolidayCalendarRow[];
}

/** The rows in date order, one section per month. Rows whose date can't be read come last, so nothing is hidden. */
export function holidayRowsByMonth(rows: readonly HolidayCalendarRow[], year: number): HolidayMonthRows[] {
  const months: { row: HolidayCalendarRow; time: number }[][] = Array.from({ length: 13 }, () => []);
  for (const row of rows) {
    const date = parseHolidayCalendarDate(row.date, year);
    months[date?.getFullYear() === year ? date.getMonth() : 12].push({ row, time: date?.getTime() ?? 0 });
  }
  return months
    .map((items, month) => ({
      title: HOLIDAY_MONTH_NAMES[month] ?? HOLIDAY_MONTH_COPY.undated,
      rows: items.sort((a, b) => a.time - b.time).map((item) => item.row),
    }))
    .filter((group) => group.rows.length > 0);
}

export interface NextHoliday {
  name: string;
  date: string;
  month: number;
  when: string;
  optional: string;
}

/** The nearest holiday from today, only while looking at this year. */
export function nextHolidayInYear(rows: HolidayCalendarRow[], year: number, today: Date): NextHoliday | null {
  if (year !== today.getFullYear()) return null;
  const row = upcomingHolidayRowsInYear(rows, year, today)[0];
  const date = row ? parseHolidayCalendarDate(row.date, year) : null;
  if (!row || !date) return null;
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((date.getTime() - start.getTime()) / 86_400_000);
  return {
    name: row.holiday.trim() || "Holiday",
    date: [row.day.trim(), row.date.trim()].filter(Boolean).join(", "),
    month: date.getMonth(),
    when: days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`,
    optional: row.optional?.trim() ?? "",
  };
}

export function downloadHolidayRowsAsCsv(rows: readonly HolidayCalendarRow[], year: string): void {
  downloadCsvFile(
    `holiday_calendar_${year}.csv`,
    HOLIDAY_CALENDAR_COLUMNS.map((column) => column.label),
    rows.map((row) => Object.fromEntries(HOLIDAY_CALENDAR_COLUMNS.map(({ key, label }) => [label, row[key]?.trim() ?? ""])))
  );
}
