/** The next days in one list: rooms I booked, events, holidays and my leave. No imports, so it can be unit-tested directly. */

export type ComingUpKind = "room" | "event" | "holiday" | "leave";

export interface ComingUpItem {
  key: string;
  kind: ComingUpKind;
  title: string;
  detail: string;
  start: Date;
  end: Date;
  /** No time of day: a holiday or leave. */
  allDay: boolean;
  href: string;
}

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** What isn't over yet and starts within `days`, soonest first. Something already going on is listed under today. */
export function comingUp(items: readonly ComingUpItem[], now: Date, days: number): (ComingUpItem & { day: Date })[] {
  const today = startOfDay(now);
  const until = new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);
  return items
    .filter((item) => item.start < until && (item.allDay ? item.end >= today : item.end > now))
    .map((item) => ({ ...item, day: item.start < today ? today : startOfDay(item.start) }))
    .sort((a, b) => a.day.getTime() - b.day.getTime() || Number(b.allDay) - Number(a.allDay) || a.start.getTime() - b.start.getTime());
}

/** Today and the working days after it, `count` in all. On a weekend it starts with that day, so "today" is always first. */
export function nextWorkingDays(today: Date, count: number): Date[] {
  const days = [startOfDay(today)];
  for (const day = startOfDay(today); days.length < count; ) {
    day.setDate(day.getDate() + 1);
    if (day.getDay() !== 0 && day.getDay() !== 6) days.push(new Date(day));
  }
  return days;
}
