"use client";

import { useQuery } from "@tanstack/react-query";

import { hrmsService } from "@/services/hrms.service";
import { isSystemProjectAllocationRow } from "@/utils/allocationList";
import { buildProfileRowsFromEmployeeAllocations } from "@/utils/dashboard/projects";

const NO_ROWS: Array<Record<string, unknown>> = [];

/** Projects on one person's record. */
export function useEmployeeRecordAllocations(empId: string, email: string, enabled: boolean) {
  const userEmail = email.trim();
  const query = useQuery({
    queryKey: ["employee-profile", empId, "allocations", userEmail],
    enabled: enabled && Boolean(userEmail),
    queryFn: async () => {
      // "all", so an allocation whose end date has passed still shows (as Offboarded).
      const res = await hrmsService.getEmployeeAllocations({ userEmail, scope: "all" });
      return buildProfileRowsFromEmployeeAllocations(res.data ?? res).filter((row) => !isSystemProjectAllocationRow(row));
    },
  });
  return { rows: query.data ?? NO_ROWS, loading: query.isLoading };
}
