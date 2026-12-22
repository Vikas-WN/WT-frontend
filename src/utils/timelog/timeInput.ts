/** Typed and listed times for the From/To fields of a time-log entry. Values are "HH:MM" (24-hour). */

export type TimeOption = { value: string; label: string; hint?: string };

const STEP_MINUTES = 15;
const pad = (n: number) => String(n).padStart(2, "0");
const toValue = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
/** "1h 30m", same wording as `formatDuration` in entryTimes.ts (kept import-free so Node's test runner can load it). */
const duration = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h && m ? `${h}h ${m}m` : h ? `${h}h` : `${m}m`;
};
const toMinutes = (value: string): number | null => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};

/** "9:45am" for "09:45". */
export function formatTime12(value: string): string {
  const minutes = toMinutes(value);
  if (minutes === null) return value;
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}:${pad(minutes % 60)}${hour < 12 ? "am" : "pm"}`;
}

/** "2:00pm – 6:00pm", matching the From/To fields, or null for an entry logged only in hours. */
export function formatTimeRange12(start?: string | null, end?: string | null): string | null {
  return start && end ? `${formatTime12(start.slice(0, 5))} – ${formatTime12(end.slice(0, 5))}` : null;
}

/**
 * Read what a person typed, the way calendar apps do: "9", "930", "9:30", "9.30", "0930", "21:30", "2130",
 * "9:30pm", "9p", "12am" (midnight), "12pm" (noon). Without am/pm the hour is read as 24-hour ("2" is 02:00, "14" is
 * 2pm). Returns "HH:MM", or null when it isn't a time.
 */
export function parseTimeInput(text: string): string | null {
  const raw = text.trim().toLowerCase().replace(/\s+/g, "").replace(/\./g, ":");
  const match = /^(\d{1,2})(?::?(\d{2}))?(a|am|p|pm)?$/.exec(raw);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = match[2] === undefined ? 0 : Number(match[2]);
  const meridiem = match[3]?.[0];
  if (minute > 59) return null;
  if (meridiem) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (meridiem === "p" ? 12 : 0);
  } else if (hour > 23) {
    return null;
  }
  return toValue(hour * 60 + minute);
}

/**
 * Quarter-hour choices for the list. With `after` (the To field), only later times are offered, each with its
 * duration ("10:45am · 1h"), like a calendar's end-time list. `current` is kept even if it is off the 15-minute grid.
 */
export function timeOptions({ after, current }: { after?: string; current?: string } = {}): TimeOption[] {
  const from = after ? toMinutes(after) : null;
  const values = new Set<number>();
  for (let m = from === null ? 0 : from + STEP_MINUTES; m < 24 * 60; m += STEP_MINUTES) values.add(m);
  const currentMinutes = current ? toMinutes(current) : null;
  if (currentMinutes !== null && (from === null || currentMinutes > from)) values.add(currentMinutes);
  return [...values].sort((a, b) => a - b).map((m) => {
    const value = toValue(m);
    return { value, label: formatTime12(value), hint: from === null ? undefined : duration(m - from) };
  });
}

/**
 * The new end time when the start moves: the entry keeps its length, as in a calendar app (09:00–10:00, start moved to
 * 09:30 → 10:30). If the old pair was not a valid range, or the kept length would pass midnight, the end stays.
 */
export function shiftEndWithStart(oldStart: string, oldEnd: string, newStart: string): string {
  const [a, b, c] = [toMinutes(oldStart), toMinutes(oldEnd), toMinutes(newStart)];
  if (a === null || b === null || c === null || b <= a) return oldEnd;
  const end = c + (b - a);
  return end < 24 * 60 ? toValue(end) : oldEnd;
}

const squash = (text: string) => text.toLowerCase().replace(/[\s:.]/g, "");

/**
 * The options that fit what was typed ("9" → 9:00am, 9:15am…, 9:00pm…; "93" → 9:30am/pm; "21" → 9:00pm…), with the
 * exact typed time first when it is valid but not on the list (e.g. "9:50").
 */
export function filterTimeOptions(options: TimeOption[], query: string): TimeOption[] {
  const q = squash(query);
  if (!q) return options;
  const matches = options.filter((o) => squash(o.label).startsWith(q) || squash(o.value).startsWith(q));
  const typed = parseTimeInput(query);
  if (typed && !matches.some((o) => o.value === typed)) {
    const listed = options.find((o) => o.value === typed);
    return [listed ?? { value: typed, label: formatTime12(typed) }, ...matches];
  }
  return matches;
}
