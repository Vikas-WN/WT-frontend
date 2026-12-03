/**
 * Pulse reminders on the HR Overview: when someone was last nudged, and whether they can be nudged again. Pure and
 * import-free (tested in scripts/tests/pulseReminders.test.mjs).
 */

/** Mirrors REMINDER_COOLDOWN in the backend's app/services/pulse_follow_up_service.py: a person reminded for a month is
 *  skipped for this long, whoever clicks. */
export const REMINDER_COOLDOWN_MS = 12 * 60 * 60 * 1000;

/** Mirrors AUTO_NUDGE_DAYS_BEFORE_MONTH_END in the backend's app/domain/pulse_follow_up.py. */
const AUTO_NUDGE_DAYS_BEFORE_MONTH_END = [5, 2];

/** "Automatic nudges go out on 26 Dec and 29 Dec." for a "YYYY-MM" review month. */
export function autoNudgeNote(month: string): string {
  const [year, number] = month.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const format = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short" });
  const [first, second] = AUTO_NUDGE_DAYS_BEFORE_MONTH_END.map((before) => format.format(Date.UTC(year, number - 1, lastDay - before)));
  return `Automatic nudges go out on ${first} and ${second}.`;
}

/** API datetimes ("dd/mm/yyyy HH:MM:SS") are in business time, APP_TIMEZONE = Asia/Kolkata, which has no daylight saving. */
const BUSINESS_UTC_OFFSET_MINUTES = 330;

const API_DATETIME = /^(\d{2})\/(\d{2})\/(\d{4})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/;

/** Epoch milliseconds of an API datetime, or null when it is missing or unreadable. */
export function parseBusinessDateTime(value: string | null | undefined): number | null {
  const match = API_DATETIME.exec(String(value ?? "").trim());
  if (!match) return null;
  const [, dd, mm, yyyy, hh, mi, ss] = match;
  const utc = Date.UTC(Number(yyyy), Number(mm) - 1, Number(dd), Number(hh), Number(mi), Number(ss ?? 0));
  return utc - BUSINESS_UTC_OFFSET_MINUTES * 60 * 1000;
}

/** "02 Dec 2026, 13:00" in business time, for any API datetime; the raw text if it can't be read. */
export function formatBusinessDateTime(value: string | null | undefined): string {
  const at = parseBusinessDateTime(value);
  if (at == null) return String(value ?? "");
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(at);
}

function ago(ms: number): string {
  const minutes = Math.max(0, Math.floor(ms / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function inHours(ms: number): string {
  const hours = Math.ceil(ms / (60 * 60 * 1000));
  return hours <= 1 ? "within the hour" : `in ${hours}h`;
}

export interface ReminderState {
  /** "Reminded 3h ago", or null when never reminded this month. */
  last: string | null;
  canNudge: boolean;
  /** Why the nudge button is off: "Reminded 3h ago · can nudge again in 9h". */
  waitHint: string | null;
}

export function reminderState(lastRemindedAt: string | null | undefined, now: number): ReminderState {
  const at = parseBusinessDateTime(lastRemindedAt);
  if (at == null) return { last: null, canNudge: true, waitHint: null };
  const elapsed = now - at;
  const last = `Reminded ${ago(elapsed)}`;
  if (elapsed >= REMINDER_COOLDOWN_MS) return { last, canNudge: true, waitHint: null };
  return { last, canNudge: false, waitHint: `${last} · can nudge again ${inHours(REMINDER_COOLDOWN_MS - elapsed)}` };
}

/** How many of these people a "Remind all" would actually reach (the rest are inside the cooldown). */
export function dueCount(rows: readonly { last_reminded_at: string | null }[], now: number): number {
  return rows.filter((r) => reminderState(r.last_reminded_at, now).canNudge).length;
}

/** "6 days" waiting, with how urgent it is: amber from 3 days, red from 7 (the brief's thresholds). */
export function waitingTone(days: number): "calm" | "warning" | "danger" {
  if (days >= 7) return "danger";
  if (days >= 3) return "warning";
  return "calm";
}
