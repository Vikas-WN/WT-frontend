"use client";

import { useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";

import { ALLOCATION_FORECAST_DAYS, ALLOCATION_FORECAST_PAGE, ALLOCATION_FORECAST_SIZE } from "@/constants/allocationApi";
import { fetchAllocationNames } from "@/hooks/allocation/useAllocationRecords";
import { hrmsService } from "@/services/hrms.service";
import { parseAllocationForecastRows } from "@/utils/allocationList";
import { nameForecastRows } from "@/utils/allocationRows";

const NO_NAMES = { byUserId: {}, byEmail: {}, projectByCode: {} };

/** Allocations that end within a number of days the person chooses. */
export function useAllocationForecast(enabled: boolean) {
  const client = useQueryClient();
  // UI state: the days asked for, and what is being typed until it is confirmed.
  const [days, setDays] = useState(ALLOCATION_FORECAST_DAYS);
  const [input, setInput] = useState(String(ALLOCATION_FORECAST_DAYS));
  const query = useQuery({
    queryKey: ["allocation", "forecast", days],
    enabled,
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const res = (await hrmsService.getAllocationForecasting({ days, page: Number(ALLOCATION_FORECAST_PAGE), size: Number(ALLOCATION_FORECAST_SIZE) })) as { data?: unknown };
      const names = await fetchAllocationNames(client).catch(() => NO_NAMES);
      return nameForecastRows(parseAllocationForecastRows(res.data ?? res), names);
    },
  });
  const choose = (next: number) => {
    setDays(next);
    setInput(String(next));
  };
  return {
    rows: query.data ?? [],
    days,
    input,
    setInput,
    choose,
    commit: () => {
      const typed = Number.parseInt(input.trim(), 10);
      choose(Number.isFinite(typed) && typed > 0 ? Math.min(365, typed) : ALLOCATION_FORECAST_DAYS);
    },
    loading: query.isFetching,
    failed: query.isError,
    refetch: query.refetch,
  };
}

export type AllocationForecastState = ReturnType<typeof useAllocationForecast>;
