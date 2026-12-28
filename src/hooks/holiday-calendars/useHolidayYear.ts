"use client";

import { useState } from "react";
import { isValidHolidayCalendarYear, useHolidayCalendarStorage } from "@/hooks/holiday-calendars/useHolidayCalendarStorage";
import type { HolidayCalendarRow } from "@/utils/holidayCalendarTable";

const YEAR_LOOKBACK = 15;
const NO_ROWS: HolidayCalendarRow[] = [];
const MISSING_FILE = /file not found|nosuchkey|not found/i;

export type HolidayYearStatus = "loading" | "failed" | "missing" | "ready";

/** The year being looked at and its stored calendar. */
export function useHolidayYear() {
  const currentYear = String(new Date().getFullYear());
  // UI state: the chosen year. A cleared or impossible year goes back to this year, so year 0 is never asked for.
  const [year, setYearState] = useState(currentYear);
  const query = useHolidayCalendarStorage(year);
  const stored = query.data?.year === Number(year) ? query.data : null;
  const missing = query.isError ? MISSING_FILE.test(query.error instanceof Error ? query.error.message : "") : !stored;
  const status: HolidayYearStatus = query.isFetching ? "loading" : stored && !query.isError ? "ready" : missing ? "missing" : "failed";

  return {
    year,
    setYear: (next: string) => setYearState(next.trim() && isValidHolidayCalendarYear(next) ? next : currentYear),
    years: Array.from({ length: YEAR_LOOKBACK + 1 }, (_, i) => String(Number(currentYear) - i)).map((value) => ({ value, label: value })),
    rows: stored?.rows ?? NO_ROWS,
    fileName: stored?.fileName ?? "",
    status,
    retry: () => void query.refetch(),
  };
}

export type HolidayYear = ReturnType<typeof useHolidayYear>;
