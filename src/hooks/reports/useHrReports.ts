"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { FILTER_ALL, REPORT_PAGE_SIZE, REPORT_QUERY_KEYS, REPORT_STALE_MS } from "@/constants/reports";
import { useBenchAging } from "@/hooks/allocation/useBenchAging";
import { hrmsService } from "@/services/hrms.service";
import type { BgvFilters } from "@/types/reports";
import { mergeBenchAgingWithInvestment } from "@/utils/reports/benchAgingRows";
import { readAttrition, readBenchPerson, readBgv, readContracts, readExperience, readHeadcount, readRoleBilling, readSkillPerson, readUtilization, reportRows } from "@/utils/reports/readReport";

const ALL_ROWS = { page: 0, size: REPORT_PAGE_SIZE };

export function useWorkforceReport(enabled = true) {
  return useQuery({
    queryKey: REPORT_QUERY_KEYS.workforce,
    staleTime: REPORT_STALE_MS,
    enabled,
    queryFn: async () => {
      const [headcount, billing, experience] = await Promise.all([
        hrmsService.getWorkforceHeadcountDistribution(ALL_ROWS),
        hrmsService.getWorkforceRoleBilling(ALL_ROWS),
        hrmsService.getWorkforceExperienceBands(ALL_ROWS),
      ]);
      return {
        headcount: reportRows(headcount).map(readHeadcount),
        billing: reportRows(billing).map(readRoleBilling),
        experience: reportRows(experience).map(readExperience),
      };
    },
  });
}

export function useUtilizationReport(enabled = true) {
  return useQuery({
    queryKey: REPORT_QUERY_KEYS.utilization,
    staleTime: REPORT_STALE_MS,
    enabled,
    queryFn: async () => readUtilization(reportRows(await hrmsService.getUtilizationByDepartment(ALL_ROWS))),
  });
}

/**
 * People without a billable project, together with those on an investment project. The API gives the bench itself to HR
 * only, so `canSeeBench` is false for an admin, who then sees the investment projects alone.
 */
export function useBenchReport(enabled: boolean, canSeeBench: boolean) {
  const bench = useBenchAging(enabled && canSeeBench);
  // Without this list the bench itself is still right, so a failure here only leaves out the investment rows.
  const investment = useQuery({
    queryKey: REPORT_QUERY_KEYS.investment,
    staleTime: REPORT_STALE_MS,
    enabled,
    queryFn: () => hrmsService.fetchAllActiveNonBenchAllocations(200).catch(() => []),
  });
  const people = useMemo(() => {
    const rows = canSeeBench ? bench.data?.rows : [];
    return rows && investment.data ? mergeBenchAgingWithInvestment(rows, investment.data).map(readBenchPerson) : undefined;
  }, [bench.data, investment.data, canSeeBench]);
  return {
    data: people,
    isPending: enabled && !people && !bench.isError,
    isError: bench.isError,
    isFetching: bench.isFetching || investment.isFetching,
    refetch: () => Promise.all([canSeeBench ? bench.refetch() : null, investment.refetch()]),
  };
}

export function useAttritionReport(fyStartYear: number, enabled = true) {
  return useQuery({
    queryKey: [...REPORT_QUERY_KEYS.attrition, fyStartYear],
    staleTime: REPORT_STALE_MS,
    enabled,
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const params = { fy_start_year: fyStartYear };
      const [overall, reasons, roles, managers, skills, regretted, tenure] = await Promise.all([
        hrmsService.getAttritionOverallPercent(params),
        hrmsService.getAttritionVoluntaryInvoluntary(params),
        hrmsService.getAttritionRoleWise(params),
        hrmsService.getAttritionManagerWise(params),
        hrmsService.getAttritionCriticalSkill(params),
        hrmsService.getAttritionRegretted(params),
        hrmsService.getAttritionAverageTenure(params),
      ]);
      return readAttrition({ overall, reasons, roles, managers, skills, regretted, tenure });
    },
  });
}

export function useSkillReport(enabled = true) {
  return useQuery({
    queryKey: REPORT_QUERY_KEYS.skills,
    staleTime: REPORT_STALE_MS,
    enabled,
    queryFn: async () => reportRows(await hrmsService.getSkillInventory(ALL_ROWS)).map(readSkillPerson),
  });
}

export function useContractReport(enabled = true) {
  return useQuery({
    queryKey: REPORT_QUERY_KEYS.contracts,
    staleTime: REPORT_STALE_MS,
    enabled,
    queryFn: async () => readContracts(reportRows(await hrmsService.getContractDistribution(ALL_ROWS))),
  });
}

const chosen = (value: string) => (value === FILTER_ALL ? undefined : value);

export function useBgvReport(filters: BgvFilters, enabled = true) {
  const { search, overall, employment, reference } = filters;
  return useQuery({
    queryKey: [...REPORT_QUERY_KEYS.bgv, search, overall, employment, reference],
    staleTime: REPORT_STALE_MS,
    enabled,
    placeholderData: keepPreviousData,
    queryFn: async () =>
      reportRows(
        await hrmsService.getBgvDashboard({
          ...ALL_ROWS,
          search: search || undefined,
          overall_status: chosen(overall),
          employment_status: chosen(employment),
          reference_status: chosen(reference),
        })
      ).map(readBgv),
  });
}

export function useLopReport(year: number, month: number, enabled = true) {
  return useQuery({
    queryKey: [...REPORT_QUERY_KEYS.lop, year, month],
    staleTime: REPORT_STALE_MS,
    enabled,
    queryFn: async () => (await hrmsService.getLopReport({ year, month })).data ?? null,
  });
}
