import { cn } from "@/lib/utils";
import type { CalendarDayInfo } from "@/hooks/timelog/useDayTimelog.types";

/** Fill of a calendar day by what it holds. First match wins; the chosen day adds its own ring on top. */
function toneOf(day: CalendarDayInfo): string {
  const hasEntries = day.entryCount > 0;
  if (day.isFuture) return "cursor-not-allowed border-transparent bg-transparent text-wt-text-faint opacity-55";
  if (day.leave && !hasEntries) return "border-sky-500/25 bg-sky-500/[0.07] hover:bg-sky-500/[0.13]";
  // Same red as a holiday on the Holidays page.
  if (day.holiday && !day.holiday.optional && !hasEntries) return "border-rose-500/30 bg-rose-500/[0.06] hover:bg-rose-500/[0.12]";
  // Something is still waiting for the manager: indigo, like "Submitted". Green only once all is approved.
  if (day.pendingCount > 0) return "border-indigo-500/25 bg-indigo-500/[0.06] hover:bg-indigo-500/[0.12]";
  if (hasEntries) return "border-emerald-500/25 bg-emerald-500/[0.07] hover:bg-emerald-500/[0.13]";
  if (day.draftCount > 0) return "border-amber-500/30 bg-amber-500/[0.08] hover:bg-amber-500/[0.14]";
  return "border-wt-border bg-wt-surface-1 hover:border-wt-border-md hover:bg-wt-surface-2";
}

export function calendarCellClass(day: CalendarDayInfo, isSelected: boolean): string {
  return cn(
    toneOf(day),
    isSelected && !day.isFuture && "border-[var(--wt-brand)] ring-2 ring-[color-mix(in_srgb,var(--wt-brand)_35%,transparent)]"
  );
}
