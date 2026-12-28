"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { ALLOCATE_FORM_COPY as COPY } from "@/constants/allocateForm";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { hrmsService } from "@/services/hrms.service";
import type { AllocationItem, AllocationRecord } from "@/types/allocationView";
import { toAllocationItems } from "@/utils/allocationItems";
import { allocationRowId, isSystemProjectAllocationRow, parseEmployeeAllocationsResponse } from "@/utils/allocationList";
import { invalidateAllocationDependentQueries } from "@/utils/allocationQueryInvalidation";

export async function fetchEmployeeAllocations(email: string): Promise<AllocationRecord[]> {
  const res = await hrmsService.getEmployeeAllocations({ userEmail: email });
  return parseEmployeeAllocationsResponse(res.data ?? res)?.allocations ?? [];
}

/** What the person chosen in the allocate form is on now and next, with a way to end one of them. */
export function useEmployeeProjects(email: string) {
  const client = useQueryClient();
  const address = email.trim().toLowerCase();
  // UI state: the allocation waiting for "Deallocate?", and whether one is being ended.
  const [confirming, setConfirming] = useState<AllocationItem | null>(null);
  const [busy, setBusy] = useState(false);
  const query = useQuery({ queryKey: ["allocation", "employee-now", address], enabled: Boolean(address), staleTime: 0, refetchOnWindowFocus: false, queryFn: () => fetchEmployeeAllocations(address) });
  const allocations = query.data ?? NONE;

  const deallocate = async (row: AllocationRecord) => {
    const id = allocationRowId(row);
    if (!id || busy) return;
    setBusy(true);
    try {
      await hrmsService.deleteAllocation(id);
      showSuccessToast(COPY.deallocated);
      await query.refetch();
      invalidateAllocationDependentQueries(client);
    } catch (error) {
      showErrorToast(error instanceof Error ? error.message : COPY.deallocateFailed);
    } finally {
      setBusy(false);
    }
  };

  return { query, allocations, items: toAllocationItems(allocations.filter((row) => !isSystemProjectAllocationRow(row))), confirming, setConfirming, busy, deallocate };
}

const NONE: AllocationRecord[] = [];

export type EmployeeProjectsState = ReturnType<typeof useEmployeeProjects>;
