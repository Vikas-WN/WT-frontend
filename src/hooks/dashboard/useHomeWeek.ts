"use client";

import { useMemo } from "react";

import { HOME_TIMELOG_PAGE_SIZE } from "@/constants/homeAttention";
import { HOME_TIME_SPENT_COPY, HOME_TIME_SPENT_MAX_ROWS, HOME_TIME_SPENT_WEEKS } from "@/constants/homeInsights";
import { useHomeTime, type HomeDay } from "@/hooks/dashboard/useHomeTime";
import { projectHours, type ProjectHours } from "@/utils/home/projectHours";
import { formatApiDate as isoDate, shiftWeekStart, toIsoDateKey, weekDaysMonSun } from "@/utils/timelog/weekDates";
import { weekTotals } from "@/utils/timelog/weekProgress";

export interface HomeWeek {
  days: HomeDay[];
  totals: ReturnType<typeof weekTotals>;
}
export interface HomeTimeSpent {
  rows: ProjectHours[];
  total: number;
  from: Date;
  /** Submitted hours of each whole week in the period, oldest first; the last one is this week. */
  weeks: { start: Date; hours: number }[];
}

const LOGGED = ["APPROVED", "SUBMITTED"];

/** This week day by day, and the last weeks by project. */
export function useHomeWeek(today: Date) {
  const { entries, dayOf, isError, refetch } = useHomeTime(today);

  const weeks = useMemo<{ current: HomeWeek; previous: HomeWeek } | undefined>(() => {
    if (!dayOf) return undefined;
    const weekOf = (start: Date): HomeWeek => {
      const days = weekDaysMonSun(start).map(dayOf);
      return { days, totals: weekTotals(days) };
    };
    return { current: weekOf(today), previous: weekOf(shiftWeekStart(today, -1)) };
  }, [dayOf, today]);

  const timeSpent = useMemo<HomeTimeSpent | undefined>(() => {
    if (!entries) return undefined;
    const logged = entries
      .filter((entry) => LOGGED.includes(entry.status.toUpperCase()))
      .map((entry) => ({ name: entry.project_name || entry.project_code, day: toIsoDateKey(entry.log_date), hours: entry.hours }));
    const wanted = shiftWeekStart(today, 1 - HOME_TIME_SPENT_WEEKS);
    // A full page may stop in the middle of its oldest day, so the period then starts the day after it.
    const oldest = entries.length >= HOME_TIMELOG_PAGE_SIZE ? new Date(`${entries.map((entry) => toIsoDateKey(entry.log_date)).sort()[0]}T00:00:00`) : null;
    if (oldest) oldest.setDate(oldest.getDate() + 1);
    const from = oldest && oldest > wanted ? oldest : wanted;
    const weekStarts = Array.from({ length: HOME_TIME_SPENT_WEEKS }, (_, index) => shiftWeekStart(wanted, index)).filter((start) => start >= from);
    const hoursIn = (start: Date) => projectHours(logged, isoDate(start), isoDate(weekDaysMonSun(start)[6]), 1, "").total;
    return { from, weeks: weekStarts.map((start) => ({ start, hours: hoursIn(start) })), ...projectHours(logged, isoDate(from), isoDate(today), HOME_TIME_SPENT_MAX_ROWS, HOME_TIME_SPENT_COPY.other) };
  }, [entries, today]);

  const state = { isError, refetch };
  return {
    week: { ...state, isError: isError && !weeks, data: weeks, isPending: !weeks && !isError },
    timeSpent: { ...state, isError: isError && !timeSpent, data: timeSpent, isPending: !timeSpent && !isError },
  };
}
