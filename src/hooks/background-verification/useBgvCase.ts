"use client";

import { useQuery } from "@tanstack/react-query";

import { ApiError } from "@/api/error";
import { BGV_CASE_KEYS } from "@/constants/backgroundVerification";
import { hrmsService } from "@/services/hrms.service";
import { toPagedRows } from "@/utils/apiRows";
import { toBgvPeople } from "@/utils/bgvFormState";

type Row = Record<string, unknown>;

export function useBgvPeople(enabled: boolean) {
  return useQuery({
    queryKey: BGV_CASE_KEYS.people,
    enabled,
    queryFn: async () => {
      const res = await hrmsService.getOnboardList({ page: "0", size: "200" });
      return toBgvPeople(toPagedRows((res as { data?: unknown }).data ?? res));
    },
  });
}

/** One person's record; null when HR has not started one. */
export function useBgvRecord(empId: string, enabled: boolean) {
  return useQuery({
    queryKey: BGV_CASE_KEYS.record(empId),
    enabled: enabled && Boolean(empId),
    // Always read afresh when a case is opened, and never swap it under someone who is typing.
    gcTime: 0,
    refetchOnWindowFocus: false,
    queryFn: async (): Promise<Row | null> => {
      try {
        const payload = ((await hrmsService.getBgvRecord(empId)).data ?? {}) as Row;
        return (payload.data ?? payload) as Row;
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
  });
}
