"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/api/error";
import { PROJECT_RECORD_COPY as COPY } from "@/constants/projectRecord";
import { useClientOpportunities } from "@/hooks/clients/useClientOpportunities";
import { useAllocationProjectEmployees } from "@/hooks/useAllocationProjectEmployees";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { hrmsService } from "@/services/hrms.service";
import { invalidateAllocationDependentQueries } from "@/utils/allocationQueryInvalidation";

/** The people on one project, with a way to end an allocation. */
export function useProjectPeople(code: string) {
  const client = useQueryClient();
  // UI state: the search text, the allocation waiting for "Deallocate?", and the one being ended.
  const [search, setSearch] = useState("");
  const [confirming, setConfirming] = useState<{ id: number; name: string } | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const term = useSearchTerm(search).trim();
  const query = useAllocationProjectEmployees(code, Boolean(code), term || undefined);

  const deallocate = async () => {
    if (!confirming || busyId !== null) return;
    setBusyId(confirming.id);
    setConfirming(null);
    try {
      await hrmsService.deleteAllocation(String(confirming.id));
      showSuccessToast(COPY.deallocated);
      await query.refetch();
      invalidateAllocationDependentQueries(client);
    } catch (error) {
      showErrorToast(error instanceof Error ? error.message : COPY.deallocateFailed);
    } finally {
      setBusyId(null);
    }
  };

  return { query, people: query.data?.employees ?? [], search, setSearch, term, confirming, setConfirming, busyId, deallocate };
}

/** The client's opportunities, and the ones WK Business links to one project. A project shows only its linked ones. */
export function useProjectOpportunities(clientExternalId: string | null, linkedIds: readonly string[]) {
  const query = useClientOpportunities({ clientId: clientExternalId, enabled: Boolean(clientExternalId) });
  const items = query.data?.items;
  const ofClient = useMemo(
    () =>
      (items ?? []).filter((opp) => {
        const owner = String(opp.clientId ?? "").trim().toLowerCase();
        return Boolean(clientExternalId) && (!owner || owner === clientExternalId!.toLowerCase());
      }),
    [items, clientExternalId]
  );
  const linked = useMemo(() => {
    const keys = new Set(linkedIds.map((id) => id.trim().toUpperCase()).filter(Boolean));
    return ofClient.filter((opp) => Boolean(opp.oppId) && keys.has(String(opp.oppId).toUpperCase()));
  }, [ofClient, linkedIds]);
  return {
    query,
    linked,
    ofClient,
    // A switched-off integration is a fact to state, not a failure to retry.
    integrationOff: query.error instanceof ApiError && query.error.status === 503,
  };
}
