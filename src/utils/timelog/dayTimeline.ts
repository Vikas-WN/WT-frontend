/**
 * Where a day's entries sit on the drawn timeline (Add time logs). Positions are percentages of the visible window.
 *
 * No imports, so it can be unit-tested directly. Times are "HH:MM" (24-hour).
 */

const DAY_MINUTES = 24 * 60;
/** The window normally shown; it grows by whole hours when an entry starts earlier or ends later. */
const DEFAULT_FROM = 8 * 60;
const DEFAULT_TO = 20 * 60;

export type TimedEntry = { id: number; start_time?: string | null; end_time?: string | null };
export type TimelineBlock<T> = { entry: T; left: number; width: number };
export type TimelineTick = { minutes: number; left: number };
export type MinuteWindow = { start: number; end: number };
export type DayTimeline<T> = { blocks: TimelineBlock<T>[]; ticks: TimelineTick[]; window: MinuteWindow };

function toMinutes(time?: string | null): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)/.exec((time ?? "").trim());
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

function rangeOf(entry: { start_time?: string | null; end_time?: string | null }): [number, number] | null {
  const start = toMinutes(entry.start_time);
  const end = toMinutes(entry.end_time);
  return start === null || end === null || end <= start ? null : [start, end];
}

/** An entry's start and end in minutes since midnight, or null when it has no valid times. */
export function minutesOf(entry: { start_time?: string | null; end_time?: string | null }): MinuteWindow | null {
  const range = rangeOf(entry);
  return range && { start: range[0], end: range[1] };
}

/** "HH:MM" for minutes since midnight. */
export function timeAt(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/** Entries logged only in hours (no times) have no place on the timeline and are left out. `fixed` keeps the window as it was. */
export function buildDayTimeline<T extends TimedEntry>(entries: readonly T[], fixed?: MinuteWindow): DayTimeline<T> {
  const timed = entries.flatMap((entry) => {
    const range = rangeOf(entry);
    return range ? [{ entry, range }] : [];
  });
  const from = fixed?.start ?? Math.min(DEFAULT_FROM, ...timed.map(({ range }) => Math.floor(range[0] / 60) * 60));
  const to = fixed?.end ?? Math.min(DAY_MINUTES, Math.max(DEFAULT_TO, ...timed.map(({ range }) => Math.ceil(range[1] / 60) * 60)));
  const percent = (minutes: number) => Math.round((minutes / (to - from)) * 10000) / 100;

  const step = to - from > 14 * 60 ? 240 : 180;
  const ticks: TimelineTick[] = [];
  for (let m = Math.ceil(from / step) * step; m <= to; m += step) ticks.push({ minutes: m, left: percent(m - from) });

  return {
    blocks: timed.map(({ entry, range }) => ({
      entry,
      left: percent(range[0] - from),
      width: percent(range[1] - range[0]),
    })),
    ticks,
    window: { start: from, end: to },
  };
}

/** The first entry whose time crosses start–end. Touching ends (one stops at 11:00, the next starts then) are fine. */
export function findOverlap<T extends TimedEntry>(start: string, end: string, others: readonly T[]): T | null {
  const mine = rangeOf({ start_time: start, end_time: end });
  if (!mine) return null;
  return others.find((other) => {
    const range = rangeOf(other);
    return range !== null && range[0] < mine[1] && mine[0] < range[1];
  }) ?? null;
}

/** When the day's last timed entry ends ("HH:MM"), so the next one can carry on from there. */
export function lastEndTime(entries: readonly TimedEntry[]): string | null {
  let latest: { end: number; time: string } | null = null;
  for (const entry of entries) {
    const range = rangeOf(entry);
    if (range && (!latest || range[1] > latest.end)) latest = { end: range[1], time: (entry.end_time ?? "").slice(0, 5) };
  }
  return latest?.time ?? null;
}

/** "HH:MM" plus some minutes, or null when it is not a time or would pass midnight. */
export function addMinutes(time: string, minutes: number): string | null {
  const start = toMinutes(time);
  if (start === null) return null;
  const total = start + minutes;
  if (total < 0 || total >= DAY_MINUTES) return null;
  return timeAt(total);
}

/** One-tap lengths, never longer than the admin's limit for one entry. */
export function quickDurations(maxHours: number): number[] {
  return [0.5, 1, 2, 3, 4].filter((hours) => hours <= maxHours);
}
