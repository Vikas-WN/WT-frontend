import { cn } from "@/lib/utils";
import type { CalendarDayInfo } from "@/hooks/timelog/useDayTimelog.types";

/** A holiday, leave or weekend is shaded, so the days that need hours stand out. What was logged is in the day's lines. */
function toneOf(day: CalendarDayInfo): string {
  const off = day.date.getDay() === 0 || day.date.getDay() === 6;
  if (day.isFuture) return "cursor-not-allowed bg-wt-surface-2";
  if (day.holiday && !day.holiday.optional) return "bg-wt-accent-soft";
  if (day.leave) return "bg-wt-info-soft";
  return off ? "bg-wt-surface-2 hover:bg-wt-surface-3" : "bg-wt-surface-1 hover:bg-wt-surface-2";
}

export function calendarCellClass(day: CalendarDayInfo, isSelected: boolean): string {
  return cn(toneOf(day), isSelected && !day.isFuture && "inset-ring-2 inset-ring-[var(--wt-brand)]");
}
