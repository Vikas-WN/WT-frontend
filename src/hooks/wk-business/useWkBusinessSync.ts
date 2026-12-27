"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/api/error";
import { WK_BUSINESS_SYNC_COPY, WK_BUSINESS_SYNC_QUERY_KEY, WK_BUSINESS_SYNC_STATUS_POLL_MS } from "@/constants/wkBusinessSync";
import { notifyError, notifySuccess } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import type { WkBusinessSyncStatus } from "@/types/wkBusinessSync";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";
import { useInvalidateClients } from "@/hooks/clients/useClients";

function unwrap(res: unknown): WkBusinessSyncStatus {
  return ((res as { data?: WkBusinessSyncStatus }).data ?? res) as WkBusinessSyncStatus;
}

/** True when a sync finished since `previous` was read and it changed clients or projects (or didn't report counts). */
export function wkSyncBroughtChanges(previous: WkBusinessSyncStatus | undefined, next: WkBusinessSyncStatus): boolean {
  if (!previous || !next.finished_at || next.finished_at === previous.finished_at || next.ok !== true) return false;
  const changed =
    next.projects_changed + (next.clients_changed ?? 0) + (next.clients_deactivated ?? 0) + (next.projects_deactivated ?? 0);
  return !Number.isFinite(changed) || changed > 0;
}

export function useWkBusinessSyncStatus() {
  const queryClient = useQueryClient();
  const invalidateClients = useInvalidateClients();
  return useQuery({
    queryKey: WK_BUSINESS_SYNC_QUERY_KEY,
    queryFn: async () => {
      const previous = queryClient.getQueryData<WkBusinessSyncStatus>(WK_BUSINESS_SYNC_QUERY_KEY);
      const next = unwrap(await hrmsService.getWkBusinessSyncStatus());
      // A scheduled sync finished with changes: refresh the client and project lists without waiting for "Sync now".
      // ("Sync now" writes its result into this cache first, so it isn't refreshed twice.)
      if (wkSyncBroughtChanges(previous, next)) invalidateClients();
      return next;
    },
    refetchInterval: WK_BUSINESS_SYNC_STATUS_POLL_MS,
    refetchIntervalInBackground: false,
  });
}

/** Pull from WK Business now; `onSynced` refreshes whatever list the page shows. */
export function useRunWkBusinessSync(onSynced: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => unwrap(await hrmsService.runWkBusinessSync()),
    onSuccess: (result) => {
      queryClient.setQueryData(WK_BUSINESS_SYNC_QUERY_KEY, result);
      if (result.ok) notifySuccess(WK_BUSINESS_SYNC_COPY.done(result.clients_fetched, result.projects_fetched));
      else notifyError(result.error ?? "WK Business sync failed.");
      onSynced();
    },
    onError: (error) =>
      notifyError(toUserFriendlyApiErrorMessage(error, error instanceof ApiError ? error.message : "Couldn't sync with WK Business.")),
  });
}
