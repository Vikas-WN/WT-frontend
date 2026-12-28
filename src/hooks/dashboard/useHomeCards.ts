"use client";

import { useIsFetching, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { HOME_HOLIDAYS_COPY, HOME_HOLIDAYS_MAX_ROWS, HOME_QUERY_KEYS, HOME_STALE_MS } from "@/constants/homeCards";
import { HOME_WHOS_OUT_DAYS } from "@/constants/homeInsights";
import { MY_HOLIDAYS_QUERY_KEY } from "@/constants/nonWorkingDay";
import { useCompanyHolidays } from "@/hooks/timelog/useCompanyHolidays";
import { holidayCalendarStorageService } from "@/services/holidayCalendarStorage.service";
import { hrmsService } from "@/services/hrms.service";
import { allocationTimeline } from "@/utils/allocationTimeline";
import { nextWorkingDays } from "@/utils/home/comingUp";
import { parseHolidayCalendarDate, upcomingHolidayRowsInYear, type HolidayCalendarRow } from "@/utils/holidayCalendarTable";
import { formatApiDate as isoDate } from "@/utils/timelog/weekDates";
import { occurrencesByDay } from "@/utils/whosOutCalendar";

export function useHomeLearning() {
  return useQuery({
    queryKey: HOME_QUERY_KEYS.learning,
    staleTime: HOME_STALE_MS,
    queryFn: async () => (await hrmsService.getMyLearningSummary()).data ?? null,
  });
}

export interface HomeProject {
  name: string;
  percent: number;
}

/** The projects I'm on now; time on the bench is not a project. */
export function useHomeProjects() {
  const query = useQuery({
    queryKey: HOME_QUERY_KEYS.allocations,
    staleTime: HOME_STALE_MS,
    queryFn: async () => ((await hrmsService.getMyAllocations()).data ?? []) as Array<Record<string, unknown>>,
  });
  const projects = useMemo<HomeProject[]>(
    () =>
      (query.data ?? [])
        // Allocated ahead of time: not a project they are on now.
        .filter((row) => allocationTimeline(String(row.start_date ?? row.startDate ?? ""), "").tone !== "upcoming")
        .map((row) => ({
          name: String(row.project_name ?? row.projectName ?? row.project_code ?? row.projectCode ?? "").trim(),
          percent: Number(row.allocation_percentage ?? row.allocationPercentage ?? row.percentage ?? 0),
        }))
        .filter((project) => project.name && project.name.toUpperCase() !== "BENCH"),
    [query.data]
  );
  return { ...query, projects };
}

/** Approvers only (managers and DMs see their team, HR and Admin everyone); the API refuses other people. Today first, then the next working days. */
export function useHomeWhosOut(enabled: boolean, everyone: boolean, now: Date) {
  const dates = useMemo(() => nextWorkingDays(now, HOME_WHOS_OUT_DAYS), [now]);
  const from = isoDate(dates[0]);
  const to = isoDate(dates[dates.length - 1]);
  const scope = everyone ? "org" : "team";
  const query = useQuery({
    queryKey: [...HOME_QUERY_KEYS.whosOut, from, to, scope],
    staleTime: HOME_STALE_MS,
    enabled,
    queryFn: async () => (await hrmsService.getWhosOut({ from, to, scope })).data ?? null,
  });
  const days = useMemo(() => {
    // Someone can have two half days on one date; they are still one person.
    const byDay = occurrencesByDay(query.data?.people ?? [], from, to);
    return dates.map((date) => ({ date, key: isoDate(date), people: (byDay.get(isoDate(date)) ?? []).filter((out, index, all) => all.findIndex((other) => other.person.email === out.person.email) === index) }));
  }, [query.data, dates, from, to]);
  return { ...query, days };
}
export type HomeOutDay = ReturnType<typeof useHomeWhosOut>["days"][number];

export interface HomeHoliday {
  key: string;
  name: string;
  label: string;
  date: Date | null;
  optional: boolean;
}

/** The same stored calendar as the Annual calendar page. This year and next, so the list still works in December. */
export function useHomeHolidays(today: Date) {
  const thisYear = today.getFullYear();
  const query = useQuery({
    queryKey: [...HOME_QUERY_KEYS.holidays, thisYear],
    staleTime: HOME_STALE_MS,
    queryFn: async (): Promise<{ year: number; rows: HolidayCalendarRow[] }[]> =>
      Promise.all(
        [thisYear, thisYear + 1].map(async (year) => {
          const stored = await holidayCalendarStorageService.fetchByYear(year).catch(() => null);
          return { year, rows: stored?.rows ?? [] };
        })
      ),
  });
  const holidays = useMemo<HomeHoliday[]>(
    () =>
      (query.data ?? [])
        .flatMap(({ year, rows }) =>
          upcomingHolidayRowsInYear(rows, year, today).map((row) => {
            const date = parseHolidayCalendarDate(row.date, year);
            return {
              key: `${year}-${row.date}-${row.holiday}`,
              name: row.holiday || HOME_HOLIDAYS_COPY.unnamed,
              label: date ? date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : row.date,
              date,
              optional: Boolean(row.optional && row.optional.trim() && row.optional !== "—"),
            };
          })
        )
        .slice(0, HOME_HOLIDAYS_MAX_ROWS),
    [query.data, today]
  );
  return { ...query, holidays };
}

/** My next days off: from the calendar my profile follows, or the uploaded company list when that one is empty. */
export function useHomeDaysOff(today: Date, uploaded: ReturnType<typeof useHomeHolidays>) {
  const mine = useCompanyHolidays();
  const loading = useIsFetching({ queryKey: MY_HOLIDAYS_QUERY_KEY }) > 0;
  const items = useMemo(() => {
    const from = isoDate(today);
    const list = ([["mandatory", false], ["optional", true]] as const).flatMap(([kind, optional]) =>
      Object.entries(mine[kind]).filter(([key]) => key >= from).map(([key, name]) => ({ key: `${kind}-${key}`, name, date: new Date(`${key}T00:00:00`), optional }))
    );
    const known = list.length ? list : uploaded.holidays.flatMap(({ key, name, date, optional }) => (date ? [{ key, name, date, optional }] : []));
    return known.sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [mine, uploaded.holidays, today]);
  return { items, next: items.find((item) => !item.optional), isPending: loading || (items.length === 0 && uploaded.isPending) };
}
export type HomeDayOff = ReturnType<typeof useHomeDaysOff>["items"][number];

/** HR and Admin: how many people are in the office, at home and on leave today. */
export function useHomeAttendance(enabled: boolean) {
  return useQuery({
    queryKey: HOME_QUERY_KEYS.attendance,
    staleTime: HOME_STALE_MS,
    enabled,
    queryFn: async () => (await hrmsService.getAttendanceToday()).data ?? null,
  });
}
