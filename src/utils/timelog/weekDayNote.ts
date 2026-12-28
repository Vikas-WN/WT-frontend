/** What one day of the week strip says under its hours. No imports, so it can be unit-tested directly. */

type Day = {
  isFuture: boolean;
  isToday: boolean;
  usualHours: number;
  approvedHours: number;
  pendingHours: number;
  draftHours: number;
  rejectedCount: number;
  holiday?: { name: string; optional: boolean } | null;
  leave?: { label: string } | null;
};

export type WeekDayNote =
  | { kind: "fix"; count: number }
  | { kind: "holiday"; name: string }
  | { kind: "leave"; name: string }
  | { kind: "off" | "upcoming" | "done" }
  | { kind: "drafts" | "missing" | "toGo"; hours: number };

const round = (value: number) => Math.round(value * 100) / 100;

/** The first thing that matters: something to correct, then why no time is expected, then what is still missing. */
export function weekDayNote(day: Day): WeekDayNote {
  const missing = round(day.usualHours - day.approvedHours - day.pendingHours - day.draftHours);
  if (day.rejectedCount > 0) return { kind: "fix", count: day.rejectedCount };
  if (day.holiday && !day.holiday.optional) return { kind: "holiday", name: day.holiday.name };
  if (day.leave && day.usualHours === 0) return { kind: "leave", name: day.leave.label };
  if (day.isFuture) return { kind: "upcoming" };
  if (missing > 0) return { kind: day.isToday ? "toGo" : "missing", hours: missing };
  if (day.draftHours > 0) return { kind: "drafts", hours: round(day.draftHours) };
  if (day.usualHours === 0) return { kind: "off" };
  return { kind: "done" };
}
