/**
 * Whether a date is a day off for the person logging time: a mandatory company holiday, a full day of approved
 * leave, or a weekend. Half-day leave is still a working day (four hours expected), so it is not a day off.
 *
 * No imports, so it can be unit-tested directly. `isoDay` is yyyy-mm-dd.
 */

export type NonWorkingDay = { kind: "holiday" | "leave" | "weekend"; name?: string };

export function nonWorkingDay(
  isoDay: string,
  context: { onFullDayLeave?: boolean; holidayName?: string }
): NonWorkingDay | null {
  // A holiday wins over leave: leave is not charged on a holiday, so "holiday" is the accurate reason.
  if (context.holidayName) return { kind: "holiday", name: context.holidayName };
  if (context.onFullDayLeave) return { kind: "leave" };
  const weekday = new Date(`${isoDay}T12:00:00`).getDay();
  if (weekday === 0 || weekday === 6) return { kind: "weekend" };
  return null;
}
