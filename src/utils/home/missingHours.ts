/** Which past working days still need time logged. No imports, so it can be unit-tested directly. */

export interface LoggedDay {
  date: Date;
  /** Usual hours for this person on this day: 0 on weekends, holidays and full-day leave. */
  usualHours: number;
  /** Submitted and approved hours. */
  loggedHours: number;
  draftHours: number;
  rejected: boolean;
}

export type MissingKind = "rejected" | "draft" | "missing";

const LOOK_BACK_WEEKS = 1;

/** Every day from last week's Monday up to and including yesterday. */
export function daysToCheck(today: Date): Date[] {
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7) - LOOK_BACK_WEEKS * 7);
  const days: Date[] = [];
  for (const day = monday; day < new Date(today.getFullYear(), today.getMonth(), today.getDate()); day.setDate(day.getDate() + 1)) days.push(new Date(day));
  return days;
}

/** Each day short of its usual hours, once: sent back, still a draft, or nothing logged. */
export function groupMissingDays(days: readonly LoggedDay[]): Record<MissingKind, Date[]> {
  const out: Record<MissingKind, Date[]> = { rejected: [], draft: [], missing: [] };
  for (const day of days) {
    if (day.usualHours <= 0 || day.loggedHours >= day.usualHours) continue;
    out[day.rejected ? "rejected" : day.draftHours > 0 ? "draft" : "missing"].push(day.date);
  }
  return out;
}
