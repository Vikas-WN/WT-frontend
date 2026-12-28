"use client";

import { useCallback } from "react";
import { useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";

import { ALLOCATION_LIST_PAGE } from "@/constants/allocationApi";
import { ALLOCATION_ONBOARD_DIRECTORY_QUERY_KEY, fetchAllocationOnboardDirectory } from "@/hooks/allocation/useAllocationOnboardDirectory";
import { fetchHrProjects, HR_PROJECTS_QUERY_KEY } from "@/hooks/allocation/useHrProjects";
import { hrmsService } from "@/services/hrms.service";
import type { AllocationRecord } from "@/types/allocationView";
import { allocationRowId, hideDeallocatedRowsWithActiveSuccessor, mergeUniqueAllocationListRows, parseAllocationListRows } from "@/utils/allocationList";
import { buildAllocationNames, nameAllocationRows, unresolvedEmails, type AllocationNames } from "@/utils/allocationRows";

export const ALLOCATION_RECORDS_QUERY_KEY = ["allocation", "records"] as const;

export async function fetchAllocationNames(client: QueryClient): Promise<AllocationNames> {
  const [users, projects] = await Promise.all([
    client.fetchQuery({ queryKey: ALLOCATION_ONBOARD_DIRECTORY_QUERY_KEY, queryFn: fetchAllocationOnboardDirectory }),
    // Without the project list the rows still show: they fall back to their own project names.
    client.fetchQuery({ queryKey: HR_PROJECTS_QUERY_KEY, queryFn: fetchHrProjects }).catch(() => null),
  ]);
  return buildAllocationNames(users, projects?.rawRows ?? []);
}

async function fetchUserName(email: string): Promise<string> {
  try {
    const res = (await hrmsService.getUser({ email })) as { data?: unknown };
    const payload = (res.data ?? res) as Record<string, unknown>;
    const nested = (payload.user ?? payload.profile) as Record<string, unknown> | undefined;
    return String(payload.name ?? nested?.name ?? "").trim();
  } catch {
    // The row keeps the address when the person can't be looked up.
    return "";
  }
}

/** Rows with the names of their people and projects filled in. */
export async function withAllocationNames(client: QueryClient, rows: AllocationRecord[]): Promise<AllocationRecord[]> {
  const names = await fetchAllocationNames(client);
  await Promise.all(
    unresolvedEmails(rows, names).map(async (email) => {
      const name = await fetchUserName(email);
      if (name) names.byEmail[email] = name;
    })
  );
  return nameAllocationRows(rows, names);
}

async function fetchAllocationRecords(client: QueryClient): Promise<AllocationRecord[]> {
  const [listed, deallocated] = await Promise.all([
    hrmsService.fetchAllAllocationPages({ view: "ALL", includeSuperseded: "true" }),
    hrmsService.fetchAllDeallocatedAllocationPages().catch(() => null),
  ]);
  let main = listed;
  if (!main.length) {
    const fallback = (await hrmsService.getAllocations({ page: ALLOCATION_LIST_PAGE, size: "200", includeSuperseded: "true" })) as { data?: unknown };
    main = parseAllocationListRows(fallback.data ?? fallback);
  }
  return withAllocationNames(client, hideDeallocatedRowsWithActiveSuccessor(mergeUniqueAllocationListRows([...main, ...(deallocated ?? [])])));
}

/** Every allocation HR can see, current and past. */
export function useAllocationRecords(enabled: boolean) {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ALLOCATION_RECORDS_QUERY_KEY, enabled, queryFn: () => fetchAllocationRecords(client), refetchOnWindowFocus: false });
  /** Takes a row away at once; the reload that follows brings the server's own answer. */
  const drop = useCallback(
    (id: string) => client.setQueryData<AllocationRecord[]>(ALLOCATION_RECORDS_QUERY_KEY, (rows) => rows?.filter((row) => allocationRowId(row) !== id)),
    [client]
  );
  return { rows: query.data ?? EMPTY, loading: query.isLoading, refreshing: query.isFetching, failed: query.isError && !query.data, refetch: query.refetch, drop };
}

const EMPTY: AllocationRecord[] = [];
