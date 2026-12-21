"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { hrmsService } from "@/services/hrms.service";
import { apiDateToInputValue, inputValueToApiDate } from "@/utils/apiDate";
import {
  isoDay,
  normalizeTeamCalendarDates,
  viewDays,
  type TeamCalendarView,
} from "@/utils/timelog/teamCalendar";

/** `start` is the view's first day: a Monday for "week", the 1st for "month". */
export function useTeamTimeCalendar(view: TeamCalendarView, start: string) {
  const days = useMemo(() => viewDays(view, start), [view, start]);
  const query = useQuery({
    queryKey: ["team-time-calendar", view, start],
    staleTime: 60_000,
    queryFn: async () => {
      const res = await hrmsService.getTeamTimeCalendar({
        year: Number(start.slice(0, 4)), month: Number(start.slice(5, 7)),
        // Without weekStart the API returns the whole month (approved and pending alike).
        weekStart: view === "week" ? inputValueToApiDate(start) : undefined,
      });
      if (!res.data) return null;
      const pending = normalizeTeamCalendarDates({
        hours: res.data.pending ?? {}, holidays: [], absences: {},
      }, apiDateToInputValue).hours;
      return { ...res.data, ...normalizeTeamCalendarDates(res.data, apiDateToInputValue), pending };
    },
  });
  return {
    days,
    today: isoDay(new Date()),
    people: query.data?.people ?? [],
    pending: query.data?.pending ?? {},
    hoursByEmail: query.data?.hours ?? {},
    absencesByEmail: query.data?.absences ?? {},
    holidays: query.data?.holidays ?? [],
    loading: query.isLoading,
    refreshing: query.isFetching,
    error: query.error ? "Could not load the team calendar." : null,
    reload: () => void query.refetch(),
  };
}
