// This file has no imports so the unit tests can load it directly.

export type TimelineTone = "quiet" | "calm" | "soon" | "urgent" | "upcoming";

export interface AllocationTimelineView {
  /** How much of the time has passed, 0 to 100; null when there is no end date. */
  percent: number | null;
  /** "12 days left", "Starts in 3 days", "Ended", "No end date". */
  label: string;
  tone: TimelineTone;
  daysLeft: number | null;
}

/** Days before the end when an allocation starts to need attention. */
export const ENDING_SOON_DAYS = 30;
const URGENT_DAYS = 7;
const DAY_MS = 86_400_000;

/** dd/mm/yyyy or yyyy-mm-dd as a day number, or null. */
export function dayOf(value: string | null | undefined): number | null {
  const raw = String(value ?? "").trim();
  const dmy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(raw);
  const ymd = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw);
  const parts = dmy ? [dmy[3], dmy[2], dmy[1]] : ymd ? [ymd[1], ymd[2], ymd[3]] : null;
  if (!parts) return null;
  return Math.floor(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])) / DAY_MS);
}

export function dayOfDate(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS);
}

function span(days: number): string {
  if (days < 60) return days === 1 ? "1 day" : `${days} days`;
  return `${Math.round(days / 30.44)} months`;
}

/** Where an allocation or a project stands today, between its two dates. */
export function allocationTimeline(start: string, end: string, today: Date = new Date()): AllocationTimelineView {
  const now = dayOfDate(today);
  const from = dayOf(start);
  const to = dayOf(end);
  if (to !== null && to < now) return { percent: 100, label: "Ended", tone: "quiet", daysLeft: null };
  if (from !== null && from > now) return { percent: 0, label: `Starts in ${span(from - now)}`, tone: "upcoming", daysLeft: to === null ? null : to - now };
  if (to === null) return { percent: null, label: "No end date", tone: "calm", daysLeft: null };
  const left = to - now;
  const total = from === null ? 0 : to - from;
  const percent = total > 0 && from !== null ? Math.round(((now - from) / total) * 100) : 100;
  const tone = left <= URGENT_DAYS ? "urgent" : left <= ENDING_SOON_DAYS ? "soon" : "calm";
  return { percent, label: left === 0 ? "Ends today" : `${span(left)} left`, tone, daysLeft: left };
}

type SummaryRow = { email: string; name: string; bench: boolean; timeline: AllocationTimelineView };

export type SummaryKey = "onProjects" | "endingSoon" | "inPool";

/** The facts above the people list. Each one is also a filter, so its number and its list use the same rule. */
export function matchesSummary(row: SummaryRow, key: SummaryKey): boolean {
  if (key === "inPool") return row.bench;
  if (row.bench || row.timeline.tone === "quiet" || row.timeline.tone === "upcoming") return false;
  return key === "onProjects" || (row.timeline.daysLeft !== null && row.timeline.daysLeft <= ENDING_SOON_DAYS);
}

/** People are counted once, however many allocations they have. */
export function summarizeAllocations(rows: readonly SummaryRow[]): Record<SummaryKey, number> {
  const count = (key: SummaryKey) => new Set(rows.filter((row) => matchesSummary(row, key)).map((r) => (r.email || r.name).toLowerCase())).size;
  return { onProjects: count("onProjects"), endingSoon: count("endingSoon"), inPool: count("inPool") };
}

/** Soonest end first; without an end date last. */
export function bySoonestEnd<T extends { end: string }>(rows: readonly T[]): T[] {
  const key = (row: T) => dayOf(row.end) ?? Number.POSITIVE_INFINITY;
  return [...rows].sort((a, b) => (key(a) === key(b) ? 0 : key(a) - key(b)));
}
