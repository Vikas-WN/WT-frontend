"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { OVERVIEW_ENDING_DAYS, OVERVIEW_QUERY_KEYS } from "@/constants/overview";
import { useHomeAttendance } from "@/hooks/dashboard/useHomeCards";
import { useHomePendingApprovals } from "@/hooks/dashboard/useHomePendingApprovals";
import { useAttritionReport, useBenchReport, useBgvReport, useContractReport, useLopReport, useUtilizationReport } from "@/hooks/reports/useHrReports";
import { hrmsService } from "@/services/hrms.service";
import { FILTER_ALL, REPORT_STALE_MS } from "@/constants/reports";
import { financialYearOf } from "@/utils/reports/groupReport";
import { reportData, toNumber } from "@/utils/reports/readReport";

const EVERY_CHECK = { search: "", overall: FILTER_ALL, employment: FILTER_ALL, reference: FILTER_ALL };

/** The counts everyone with this page sees. Null when the API refuses one to this role, so one refusal doesn't blank the rest. */
export function useOverviewFigures(enabled: boolean) {
  return useQuery({
    queryKey: OVERVIEW_QUERY_KEYS.figures,
    staleTime: REPORT_STALE_MS,
    enabled,
    queryFn: async () => {
      const [people, notifications, timelogs] = await Promise.allSettled([
        hrmsService.getOnboardList({ page: "0", size: "1" }),
        hrmsService.getNotifications({ page: "0", size: "50" }),
        hrmsService.getTimelogs({ page: "0", size: "20" }),
      ]);
      if ([people, notifications, timelogs].every((part) => part.status === "rejected")) throw new Error("overview figures unavailable");
      return {
        people: people.status === "fulfilled" ? (people.value.data.total ?? null) : null,
        unread: notifications.status === "fulfilled" ? (notifications.value.data.items?.filter((item) => !item.is_read).length ?? 0) : null,
        timelogs: timelogs.status === "fulfilled" ? (timelogs.value.data.total ?? null) : null,
      };
    },
  });
}

/** Everything HR and Admin see on top of the counts. The bench is HR's alone, like in the API. */
export function useOverviewOrganisation(enabled: boolean, isHr: boolean) {
  // Read once: the month and financial year the page opens with.
  const [today] = useState(() => new Date());
  const attendance = useHomeAttendance(enabled);
  const utilization = useUtilizationReport(enabled);
  const attrition = useAttritionReport(financialYearOf(today), enabled);
  const contracts = useContractReport(enabled);
  const bgv = useBgvReport(EVERY_CHECK, enabled);
  const lop = useLopReport(today.getFullYear(), today.getMonth() + 1, enabled);
  const bench = useBenchReport(enabled && isHr, isHr);
  const approvals = useHomePendingApprovals(enabled);
  const ending = useQuery({
    queryKey: [...OVERVIEW_QUERY_KEYS.endingSoon, OVERVIEW_ENDING_DAYS],
    staleTime: REPORT_STALE_MS,
    enabled,
    queryFn: async () => toNumber(reportData(await hrmsService.getAllocationForecasting({ days: OVERVIEW_ENDING_DAYS, page: 0, size: 1 })).total_elements),
  });
  const refetch = () => Promise.all([attendance, utilization, attrition, contracts, bgv, lop, ending, ...(isHr ? [bench] : [])].map((query) => query.refetch()));
  return { today, attendance, utilization, attrition, contracts, bgv, lop, bench, approvals, ending, refetch };
}

export type OverviewOrganisation = ReturnType<typeof useOverviewOrganisation>;
