"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { ApiError } from "@/api/error";
import { ANALYTICS_MAX_PAGES, ANALYTICS_PAGE_SIZE, ANALYTICS_QUERY_KEYS, ANALYTICS_STALE_MS, TIME_STATUS_LABELS } from "@/constants/homeAnalytics";
import { useAuth } from "@/context/AuthContext";
import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import { hrmsService } from "@/services/hrms.service";
import { apiDateToInputValue } from "@/utils/apiDate";
import type { Fact } from "@/utils/analytics/crossFilter";
import { dateOf, lastWeeks, monthsOf, weekdayOf, weekOf } from "@/utils/analytics/analyticsWeeks";
import { TASK_CATEGORY_LABELS } from "@/utils/timelog/categories";
import { normalizeDayTimelogEntries } from "@/utils/timelog/normalizeWeekSnapshot";
import { normalizeTeamCalendarDates } from "@/utils/timelog/teamCalendar";
import { formatApiDate as isoDate, toIsoDateKey } from "@/utils/timelog/weekDates";

/** Hours of one person on one day, for one project and task where that is known. */
export interface TimeFact extends Fact {
  hours: number;
}
export interface TimeFacts {
  facts: TimeFact[];
  /** Hours in the same number of weeks before, up to the same weekday; null when they aren't all known. */
  before: TimeFact[] | null;
  /** Everyone who could have logged time, for a team. */
  people: Record<string, string>;
  /** True when older entries were left out. */
  cut: boolean;
}

const hoursFact = (day: string, hours: number, dims: Record<string, string>): TimeFact => ({ hours, dims: { day, week: weekOf(day), weekday: weekdayOf(day), ...dims } });

const daysBefore = (iso: string, days: number) => {
  const date = dateOf(iso);
  date.setDate(date.getDate() - days);
  return isoDate(date);
};

/** My entries, newest first, back to `from`. Stops early after the last page. */
async function entriesSince(from: string): Promise<{ entries: DayTimelogEntry[]; complete: boolean }> {
  const entries: DayTimelogEntry[] = [];
  for (let page = 0; page < ANALYTICS_MAX_PAGES; page += 1) {
    const rows = normalizeDayTimelogEntries((await hrmsService.getTimelogs({ page: String(page), size: String(ANALYTICS_PAGE_SIZE) })).data);
    entries.push(...rows);
    if (rows.length < ANALYTICS_PAGE_SIZE || rows.some(({ log_date }) => toIsoDateKey(log_date) < from)) return { entries, complete: true };
  }
  return { entries, complete: false };
}

/** My submitted time of the last weeks, by project and task. */
export function useMyTimeFacts(today: Date, weeks: number) {
  const { user } = useAuth();
  const first = lastWeeks(today, weeks)[0];
  const beforeFrom = daysBefore(first, weeks * 7);
  const query = useQuery({
    queryKey: [...ANALYTICS_QUERY_KEYS.mine, user?.email ?? "", beforeFrom],
    staleTime: ANALYTICS_STALE_MS,
    queryFn: () => entriesSince(beforeFrom),
  });
  const data = useMemo<TimeFacts | undefined>(() => {
    if (!query.data) return undefined;
    const { entries, complete } = query.data;
    const all = entries
      .filter(({ status }) => status in TIME_STATUS_LABELS)
      .map((entry) =>
        hoursFact(toIsoDateKey(entry.log_date), entry.hours, {
          project: entry.project_name || entry.project_code,
          task: TASK_CATEGORY_LABELS[entry.task_category] ?? entry.task_category.replaceAll("_", " "),
          status: entry.status,
        })
      );
    const todayKey = isoDate(today);
    const between = (from: string, to: string) => all.filter(({ dims }) => dims.day >= from && dims.day <= to);
    return { facts: between(first, todayKey), before: complete ? between(beforeFrom, daysBefore(todayKey, weeks * 7)) : null, people: {}, cut: !complete };
  }, [query.data, today, first, beforeFrom, weeks]);
  return { data, isPending: query.isPending, isError: query.isError, refetch: query.refetch };
}

const NOT_ALLOWED = 403;

/** The submitted time of the people on my projects. `noTeam` when I don't manage one. */
export function useTeamTimeFacts(today: Date, weeks: number) {
  const { user } = useAuth();
  const mondays = useMemo(() => lastWeeks(today, weeks), [today, weeks]);
  const query = useQuery({
    queryKey: [...ANALYTICS_QUERY_KEYS.team, user?.email ?? "", mondays[0], isoDate(today)],
    staleTime: ANALYTICS_STALE_MS,
    retry: (count, error) => !(error instanceof ApiError && error.status === NOT_ALLOWED) && count < 2,
    queryFn: () => Promise.all(monthsOf(mondays, today).map(async ([year, month]) => (await hrmsService.getTeamTimeCalendar({ year, month })).data)),
  });
  const data = useMemo<TimeFacts | undefined>(() => {
    if (!query.data) return undefined;
    const todayKey = isoDate(today);
    const people: Record<string, string> = {};
    const facts = query.data.flatMap((month) => {
      if (!month) return [];
      for (const person of month.people) people[person.email] = person.name;
      return Object.entries({ APPROVED: month.hours, SUBMITTED: month.pending ?? {} }).flatMap(([status, hours]) =>
        Object.entries(normalizeTeamCalendarDates({ hours, holidays: [], absences: {} }, apiDateToInputValue).hours).flatMap(([person, days]) =>
          Object.entries(days).filter(([day]) => day >= mondays[0] && day <= todayKey).map(([day, value]) => hoursFact(day, value, { person, status }))
        )
      );
    });
    return { facts, before: null, people, cut: false };
  }, [query.data, mondays, today]);
  const noTeam = query.error instanceof ApiError && query.error.status === NOT_ALLOWED;
  return { data, noTeam, isPending: query.isPending, isError: query.isError, refetch: query.refetch };
}
