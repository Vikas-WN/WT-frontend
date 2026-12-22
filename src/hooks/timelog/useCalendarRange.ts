"use client";

import { useMemo } from "react";
import { parseApiDate } from "@/utils/apiDate";

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

/** Without a joining date (common for HR and managers), go back this many years so month navigation still works. */
const YEARS_WITHOUT_JOINING_DATE = 5;

/** Which months the time-log calendar can show: from the joining month up to the current one. */
export function useCalendarRange(viewYear: number, viewMonth: number, doj?: string) {
  return useMemo(() => {
    const now = new Date();
    const last = { year: now.getFullYear(), month: now.getMonth() };
    const joined = parseApiDate(doj);
    const first = joined
      ? { year: joined.getFullYear(), month: joined.getMonth() }
      : { year: last.year - YEARS_WITHOUT_JOINING_DATE, month: 0 };

    // Newest first, so the current year is at the top of the list.
    const years = Array.from({ length: Math.max(1, last.year - first.year + 1) }, (_, i) => last.year - i);
    const inRange = (month: number) =>
      (viewYear > first.year || month >= first.month) && (viewYear < last.year || month <= last.month);
    return {
      yearOptions: years.map((year) => ({ value: String(year), label: String(year) })),
      monthOptions: MONTH_NAMES.map((label, month) => ({ value: String(month), label })).filter((_, month) => inRange(month)),
      canGoPrevious: viewYear > first.year || (viewYear === first.year && viewMonth > first.month),
      canGoNext: viewYear < last.year || (viewYear === last.year && viewMonth < last.month),
    };
  }, [viewYear, viewMonth, doj]);
}
