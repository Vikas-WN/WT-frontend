"use client";

import { useMemo } from "react";

import { ANALYTICS_WEEKS_AHEAD } from "@/constants/homeAnalytics";
import { useWeeklyUtilization } from "@/hooks/reports/useWeeklyUtilization";
import type { Fact } from "@/utils/analytics/crossFilter";
import { lastWeeks } from "@/utils/analytics/analyticsWeeks";
import { inputValueToApiDate } from "@/utils/apiDate";
import { toIsoDateKey } from "@/utils/timelog/weekDates";

/** One person in one week. Percentages are of a full week. */
export interface LoadFact extends Fact {
  planned: number;
  /** Null when they were on leave all week, and for weeks that aren't over. */
  actual: number | null;
  hours: number;
}

/** HR and Admin: planned and logged time of everyone, the last weeks and the ones ahead. */
export function useCompanyFacts(today: Date, weeks: number) {
  const past = lastWeeks(today, weeks);
  const thisWeek = past[past.length - 1];
  const query = useWeeklyUtilization({ start: inputValueToApiDate(past[0]), weeks: weeks + ANALYTICS_WEEKS_AHEAD });
  const data = useMemo(() => {
    if (!query.data) return undefined;
    const names: Record<string, string> = {};
    const facts = query.data.people.flatMap((person): LoadFact[] => {
      names[person.email] = person.name;
      return person.weeks.map((cell) => {
        const week = toIsoDateKey(cell.week_start);
        return { planned: cell.planned_percent, actual: week < thisWeek ? cell.actual_percent : null, hours: cell.logged_hours, dims: { week, department: person.department, person: person.email, level: cell.level } };
      });
    });
    return { facts, names, weeks: [...new Set(query.data.weeks.map(toIsoDateKey))].sort() };
  }, [query.data, thisWeek]);
  return { data, thisWeek, isPending: query.isPending, isError: query.isError, isRefreshing: query.isPlaceholderData, refetch: query.refetch };
}
export type CompanyFacts = NonNullable<ReturnType<typeof useCompanyFacts>["data"]>;
