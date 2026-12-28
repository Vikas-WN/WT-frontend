import { formatShortRange } from "@/utils/shortDateRange";
import { formatApiDate as isoDate, normalizeWeekStart, shiftWeekStart, weekDaysMonSun } from "@/utils/timelog/weekDates";

const YEAR = / \d{4}/g;

export const dateOf = (iso: string) => new Date(`${iso}T00:00:00`);
export const weekOf = (iso: string) => isoDate(normalizeWeekStart(dateOf(iso)));

/** The Mondays of the last `count` weeks, this week last. */
export function lastWeeks(today: Date, count: number): string[] {
  return Array.from({ length: count }, (_, index) => isoDate(shiftWeekStart(today, index + 1 - count)));
}

/** "21 – 27 Dec" */
export function weekRange(monday: string): string {
  const days = weekDaysMonSun(dateOf(monday));
  // The year is left off: a period is never longer than a few months.
  return formatShortRange(days[0], days[6], days[6]).replace(YEAR, "");
}
export const shortDay = (iso: string) => formatShortRange(dateOf(iso), dateOf(iso), dateOf(iso));

/** Every month that has a day of these weeks, as [year, month 1 to 12]. */
export function monthsOf(weeks: readonly string[], today: Date): Array<[number, number]> {
  const first = dateOf(weeks[0]);
  const count = (today.getFullYear() - first.getFullYear()) * 12 + today.getMonth() - first.getMonth() + 1;
  return Array.from({ length: count }, (_, index) => {
    const month = new Date(first.getFullYear(), first.getMonth() + index, 1);
    return [month.getFullYear(), month.getMonth() + 1];
  });
}

/** 0 for Monday to 6 for Sunday. */
export const weekdayOf = (iso: string) => String((dateOf(iso).getDay() + 6) % 7);
