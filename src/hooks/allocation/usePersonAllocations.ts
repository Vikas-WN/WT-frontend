"use client";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { withAllocationNames } from "@/hooks/allocation/useAllocationRecords";
import { hrmsService } from "@/services/hrms.service";
import type { AllocationRecord, EmployeeAllocationsView } from "@/types/allocationView";
import { toAllocationItems } from "@/utils/allocationItems";
import { allocationRowId, isSystemProjectAllocationRow, parseEmployeeAllocationsResponse, sortAllocationListForDisplay } from "@/utils/allocationList";
import { allocationRowEmail } from "@/utils/allocationRows";

interface OpenedPerson {
  name: string;
  email: string;
  userId?: number;
  highlightedId: string;
}

/** The person whose allocations are open beside the list. */
export function usePersonAllocations() {
  const client = useQueryClient();
  // UI state: who is open. The last person stays known while the panel slides away, so it doesn't empty first.
  const [person, setPerson] = useState<OpenedPerson | null>(null);
  const [open, setOpen] = useState(false);
  const query = useQuery({
    queryKey: ["allocation", "person", person?.email || person?.userId],
    enabled: open && Boolean(person?.email || person?.userId),
    staleTime: 0,
    queryFn: async () => {
      const parsed = parseEmployeeAllocationsResponse(
        await hrmsService.getEmployeeAllocations(person?.email ? { userEmail: person.email, scope: "all" } : { userId: person!.userId!, scope: "all" })
      );
      if (!parsed) throw new Error("Could not load employee allocations.");
      return { ...parsed, allocations: sortAllocationListForDisplay(await withAllocationNames(client, parsed.allocations)) };
    },
  });
  const view = useMemo<EmployeeAllocationsView | null>(
    () =>
      query.data && person
        ? {
            name: query.data.employeeName || person.name,
            email: (query.data.employeeEmail || person.email).toLowerCase(),
            totalPercent: query.data.totalAllocatedPercent,
            highlightedId: person.highlightedId,
            items: toAllocationItems(query.data.allocations.filter((row) => !isSystemProjectAllocationRow(row))),
          }
        : null,
    [query.data, person]
  );
  return {
    person,
    isOpen: open,
    view,
    loading: query.isLoading,
    failed: query.isError && !query.data,
    refetch: query.refetch,
    open: (row: AllocationRecord) => {
      const email = allocationRowEmail(row);
      const userId = Number(row.user_id ?? row.userId ?? Number.NaN);
      setPerson({ name: String(row.employee_name ?? row.employeeName ?? email).trim(), email, userId: Number.isFinite(userId) ? userId : undefined, highlightedId: allocationRowId(row) });
      setOpen(true);
    },
    close: () => setOpen(false),
  };
}
