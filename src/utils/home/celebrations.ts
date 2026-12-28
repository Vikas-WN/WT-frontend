import { HOME_CELEBRATIONS_COPY as COPY } from "@/constants/homeCards";
import type { CelebrationEntry, CelebrationKind, CelebrationsData } from "@/services/hrms.service";
import { parseApiDate } from "@/utils/apiDate";

export type Celebration = CelebrationEntry & { kind: CelebrationKind };

/** Birthdays and anniversaries in one list, the nearest first. */
export function mergeCelebrations(data: CelebrationsData | null | undefined): Celebration[] {
  return [
    ...(data?.birthdays ?? []).map((entry) => ({ ...entry, kind: "birthday" as const })),
    ...(data?.anniversaries ?? []).map((entry) => ({ ...entry, kind: "anniversary" as const })),
  ].sort((a, b) => a.days_until - b.days_until);
}

export const celebrationKey = (entry: Celebration) => `${entry.kind}-${entry.user_id}`;

export const isMine = (entry: Celebration, email: string | null | undefined) => entry.email.toLowerCase() === (email ?? "").toLowerCase();

/** "Today", "Tomorrow", "In 4 days", then the date. */
export function celebrationWhen(entry: Celebration): string {
  const days = entry.days_until;
  if (days === 0) return COPY.today;
  if (days === 1) return COPY.tomorrow;
  if (days <= 6) return COPY.inDays(days);
  const date = parseApiDate(entry.next_date);
  if (!date) return Number.isFinite(days) ? COPY.inDays(days) : COPY.upcoming;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function celebrationWhat(entry: Celebration): string {
  return entry.kind === "birthday" ? COPY.birthday : COPY.anniversary(entry.years);
}
