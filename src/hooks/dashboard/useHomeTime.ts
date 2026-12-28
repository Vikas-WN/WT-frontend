"use client";

import { useIsFetching, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { HOME_TIMELOG_PAGE_SIZE } from "@/constants/homeAttention";
import { HOME_QUERY_KEYS, HOME_STALE_MS } from "@/constants/homeCards";
import { MY_HOLIDAYS_QUERY_KEY } from "@/constants/nonWorkingDay";
import { useAuth } from "@/context/AuthContext";
import { useMyLeaveRequests } from "@/hooks/leave/useMyLeaveRequests";
import { useCompanyHolidays } from "@/hooks/timelog/useCompanyHolidays";
import { hrmsService } from "@/services/hrms.service";
import { formatApiDate, parseApiDate } from "@/utils/apiDate";
import { daysToCheck } from "@/utils/home/missingHours";
import { LEAVE_DAY_LABEL, leaveLabelsByDate } from "@/utils/timelog/leaveDays";
import { normalizeDayTimelogEntries } from "@/utils/timelog/normalizeWeekSnapshot";
import { formatApiDate as isoDate, toIsoDateKey, weekDaysMonSun } from "@/utils/timelog/weekDates";
import { usualHours } from "@/utils/timelog/weekProgress";
import { requestFinalStatus } from "@/utils/userRequest";

/** One day of mine: what is logged, and what is usual once weekends, holidays and leave are taken off. */
export interface HomeDay {
  date: Date;
  dateKey: string;
  isToday: boolean;
  isFuture: boolean;
  usualHours: number;
  approvedHours: number;
  pendingHours: number;
  draftHours: number;
  rejectedCount: number;
  holiday: { name: string; optional: boolean } | null;
  leave: { label: string } | null;
}

/** My recent time entries with the leave and holidays around them. Several cards read it; React Query fetches it once. */
export function useHomeTime(today: Date) {
  const { user } = useAuth();
  const logs = useQuery({
    queryKey: HOME_QUERY_KEYS.timelogs,
    staleTime: HOME_STALE_MS,
    queryFn: async () => normalizeDayTimelogEntries((await hrmsService.getTimelogs({ page: "0", size: String(HOME_TIMELOG_PAGE_SIZE) })).data),
  });
  const range = useMemo(() => ({ from: formatApiDate(daysToCheck(today)[0]), to: formatApiDate(weekDaysMonSun(today)[6]) }), [today]);
  const leave = useMyLeaveRequests(user?.email ?? "", true, range.from, range.to);
  const holidays = useCompanyHolidays();
  const holidaysLoading = useIsFetching({ queryKey: MY_HOLIDAYS_QUERY_KEY }) > 0;
  const joinedOn = useMemo(() => parseApiDate(user?.doj), [user?.doj]);

  const dayOf = useMemo(() => {
    if (!logs.data || !leave.data || holidaysLoading) return null;
    const leaveByDate = leaveLabelsByDate(leave.data, { statusOf: requestFinalStatus, parseDate: parseApiDate, toKey: isoDate });
    const todayKey = isoDate(today);
    return (date: Date): HomeDay => {
      const dateKey = isoDate(date);
      const entries = logs.data.filter((entry) => toIsoDateKey(entry.log_date) === dateKey);
      const withStatus = (status: string) => entries.filter((entry) => entry.status.toUpperCase() === status);
      const hours = (status: string) => withStatus(status).reduce((sum, entry) => sum + entry.hours, 0);
      const label = leaveByDate[dateKey];
      const mandatory = holidays.mandatory[dateKey];
      const optional = holidays.optional[dateKey];
      return {
        date,
        dateKey,
        isToday: dateKey === todayKey,
        isFuture: dateKey > todayKey,
        usualHours: usualHours({ date, onHoliday: Boolean(mandatory), leave: !label ? null : label === LEAVE_DAY_LABEL ? "full" : "half", joinedOn }),
        approvedHours: hours("APPROVED"),
        pendingHours: hours("SUBMITTED"),
        draftHours: hours("DRAFT"),
        rejectedCount: withStatus("REJECTED").length,
        holiday: mandatory ? { name: mandatory, optional: false } : optional ? { name: optional, optional: true } : null,
        leave: label ? { label } : null,
      };
    };
  }, [logs.data, leave.data, holidaysLoading, holidays, joinedOn, today]);

  return {
    entries: logs.data,
    /** Null until everything it depends on has loaded. */
    dayOf,
    isError: logs.isError || leave.isError,
    refetch: () => void Promise.all([logs.isError ? logs.refetch() : null, leave.isError ? leave.refetch() : null]),
  };
}
