import type { OverworkAlert } from "@/types/overwork";

/** Where `hours` falls on the alert's bars; the longest week fills the row. */
export function overworkBarPercent(hours: number, alert: Pick<OverworkAlert, "weeks" | "limit_hours">): number {
  const longest = Math.max(alert.limit_hours, ...alert.weeks.map((week) => week.hours));
  return Math.round((hours / longest) * 100);
}
