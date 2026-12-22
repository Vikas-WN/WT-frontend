/**
 * How full a day and a week are on Add time logs.
 *
 * No imports, so it can be unit-tested directly.
 */

export const FULL_DAY_HOURS = 8;
export const HALF_DAY_HOURS = 4;

/** Usual hours for a day: none on a weekend, company holiday, full-day leave or before joining; four on half-day leave. */
export function usualHours(day: {
  date: Date;
  onHoliday?: boolean;
  leave?: "full" | "half" | null;
  joinedOn?: Date | null;
}): number {
  const weekday = day.date.getDay();
  if (weekday === 0 || weekday === 6 || day.onHoliday || day.leave === "full") return 0;
  if (day.joinedOn && day.date < day.joinedOn) return 0;
  return day.leave === "half" ? HALF_DAY_HOURS : FULL_DAY_HOURS;
}

type WeekDay = { dateKey: string; isToday: boolean; isCurrentMonth: boolean };

/** The seven days to show: the chosen day's week, else today's, else the first week of the month on screen. */
export function weekInView<T extends WeekDay>(days: readonly T[], selectedKey: string | null): T[] {
  const find = (match: (day: T) => boolean) => days.findIndex(match);
  const candidates = [
    find((day) => day.dateKey === selectedKey),
    find((day) => day.isToday),
    find((day) => day.isCurrentMonth),
  ];
  const index = candidates.find((i) => i >= 0) ?? 0;
  const start = Math.floor(index / 7) * 7;
  return days.slice(start, start + 7);
}

/** Drop trailing weeks that hold no day of the month on screen. */
export function trimWeeks<T extends WeekDay>(days: readonly T[]): T[] {
  let end = days.length;
  while (end >= 7 && days.slice(end - 7, end).every((day) => !day.isCurrentMonth)) end -= 7;
  return days.slice(0, end);
}

type Hours = { approvedHours: number; pendingHours: number; draftHours: number };

/** Bar heights/lengths in percent of `usual` (or of a full day), never adding up to more than 100. */
export function fillShares(hours: Hours, usual: number): { approved: number; pending: number; draft: number } {
  const total = hours.approvedHours + hours.pendingHours + hours.draftHours;
  const scale = Math.max(usual || FULL_DAY_HOURS, total);
  const share = (value: number) => (value / scale) * 100;
  return { approved: share(hours.approvedHours), pending: share(hours.pendingHours), draft: share(hours.draftHours) };
}

const round = (value: number) => Math.round(value * 100) / 100;

export function weekTotals(days: readonly (Hours & { usualHours: number })[]) {
  const sum = (pick: (day: Hours & { usualHours: number }) => number) => round(days.reduce((t, day) => t + pick(day), 0));
  return {
    submitted: sum((day) => day.approvedHours + day.pendingHours),
    drafts: sum((day) => day.draftHours),
    usual: sum((day) => day.usualHours),
  };
}
