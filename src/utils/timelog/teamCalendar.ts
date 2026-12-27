/**
 * What each cell of the team-time calendar shows: one person on one day.
 *
 * No imports, so it can be unit-tested directly. Dates are ISO (yyyy-mm-dd) throughout.
 */

export type TeamCalendarCellKind =
  | "weekend"
  | "holiday"
  | "leave"
  | "half-leave"
  | "hours"
  | "wfh"
  | "missing"
  | "future";

export type TeamCalendarCell = {
  kind: TeamCalendarCellKind;
  /** Approved hours logged that day, when there are any. */
  hours?: number;
  /** A short tag shown with the hours, e.g. work from home on a day that also has time logged. */
  tag?: string;
  /** The holiday's name, for a holiday cell. */
  title?: string;
};

export type TeamCalendarAbsence = {
  type: string;
  from_date: string;
  to_date: string;
  is_half_day: boolean;
  half_day_first?: boolean;
  half_day_last?: boolean;
  excluded_dates?: string[];
};

export type TeamCalendarHoliday = { date: string; name: string; is_optional: boolean };

/** The API formats date keys as well as values in dd/mm/yyyy. */
export function normalizeTeamCalendarDates(
  data: {
    hours: Record<string, Record<string, number>>;
    absences: Record<string, TeamCalendarAbsence[]>;
    holidays: TeamCalendarHoliday[];
  },
  iso: (day: string) => string
) {
  return {
    hours: Object.fromEntries(
      Object.entries(data.hours).map(([email, days]) => [
        email,
        Object.fromEntries(Object.entries(days).map(([day, hours]) => [iso(day), hours])),
      ])
    ),
    absences: Object.fromEntries(
      Object.entries(data.absences).map(([email, entries]) => [
        email,
        entries.map((entry) => ({
          ...entry,
          from_date: iso(entry.from_date),
          to_date: iso(entry.to_date),
          excluded_dates: entry.excluded_dates?.map(iso),
        })),
      ])
    ),
    holidays: data.holidays.map((holiday) => ({ ...holiday, date: iso(holiday.date) })),
  };
}

export function isoDay(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Every day of a month, as ISO strings. */
export function daysOfMonth(year: number, month: number): string[] {
  const count = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: count }, (_, i) => isoDay(new Date(year, month, i + 1)));
}

export function isWeekend(day: string): boolean {
  const weekday = new Date(`${day}T00:00:00`).getDay();
  return weekday === 0 || weekday === 6;
}

/**
 * The mandatory holidays by date. An optional holiday is a choice, not a closure, so it does not turn a day into a
 * holiday for everyone — it is listed separately by the caller.
 */
export function mandatoryHolidays(holidays: readonly TeamCalendarHoliday[]): Record<string, string> {
  const byDate: Record<string, string> = {};
  for (const holiday of holidays) {
    if (holiday.is_optional) continue;
    byDate[holiday.date] = byDate[holiday.date] ? `${byDate[holiday.date]}, ${holiday.name}` : holiday.name;
  }
  return byDate;
}

function absenceOn(absences: readonly TeamCalendarAbsence[], day: string, kind: "leave" | "wfh") {
  for (const absence of absences) {
    const type = absence.type.toUpperCase();
    if (kind === "leave" ? type !== "LEAVE" : !["WFH", "WFH_EXCEPTION"].includes(type)) continue;
    if (day < absence.from_date || day > absence.to_date) continue;
    if (absence.excluded_dates?.includes(day)) continue;
    return absence;
  }
  return null;
}

export function teamCalendarCell(input: {
  day: string;
  today: string;
  hours?: number;
  absences: readonly TeamCalendarAbsence[];
  holidays: Record<string, string>;
}): TeamCalendarCell {
  const { day, today, absences, holidays } = input;
  const hours = input.hours && input.hours > 0 ? input.hours : undefined;
  if (isWeekend(day)) return hours ? { kind: "hours", hours, tag: "Weekend" } : { kind: "weekend" };
  if (holidays[day]) return hours ? { kind: "hours", hours, tag: "Holiday" } : { kind: "holiday", title: holidays[day] };
  const leave = absenceOn(absences, day, "leave");
  const wfh = absenceOn(absences, day, "wfh");
  if (leave) {
    const half = leave.is_half_day || (leave.half_day_first && day === leave.from_date)
      || (leave.half_day_last && day === leave.to_date);
    if (!half) return { kind: "leave" };
    return { kind: "half-leave", hours, ...(wfh ? { tag: "WFH" } : {}) };
  }
  if (hours) return wfh ? { kind: "hours", hours, tag: "WFH" } : { kind: "hours", hours };
  if (wfh) return day > today ? { kind: "wfh" } : { kind: "missing", tag: "WFH" };
  return { kind: day > today ? "future" : "missing" };
}

/** Hours a person logged across the month. */
export function monthTotal(hoursByDay: Record<string, number> | undefined, days: readonly string[]): number {
  if (!hoursByDay) return 0;
  const total = days.reduce((sum, day) => sum + (hoursByDay[day] ?? 0), 0);
  return Math.round(total * 100) / 100;
}

export type TeamCalendarView = "week" | "month";

/** The first day shown for a view: the Monday of the week, or the 1st of the month. */
export function viewStart(view: TeamCalendarView, date: Date, offset = 0): string {
  if (view === "week") return reviewWeek(date, offset)[0];
  return isoDay(new Date(date.getFullYear(), date.getMonth() + offset, 1));
}

/** The days a view covers, starting from its `viewStart`. */
export function viewDays(view: TeamCalendarView, start: string): string[] {
  const date = new Date(start + "T12:00:00");
  return view === "week" ? reviewWeek(date) : daysOfMonth(date.getFullYear(), date.getMonth());
}

/** Switching views keeps you near the same dates: a week opens its month; a month opens today's week or its first week. */
export function switchViewStart(next: TeamCalendarView, start: string, today: string): string {
  if (next === "month") return viewStart("month", new Date(start + "T12:00:00"));
  return start.slice(0, 7) === today.slice(0, 7)
    ? viewStart("week", new Date(today + "T12:00:00"))
    : viewStart("week", new Date(start + "T12:00:00"));
}

export function reviewWeek(date: Date, offset = 0) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - (date.getDay() + 6) % 7 + offset * 7);
  return Array.from({ length: 7 }, (_, i) =>
    isoDay(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i))
  );
}
