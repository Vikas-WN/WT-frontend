"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/api/error";
import { WK_BUSINESS_SYNC_COPY, WK_BUSINESS_SYNC_QUERY_KEY, WK_BUSINESS_SYNC_STATUS_POLL_MS } from "@/constants/wkBusinessSync";
import { notifyError, notifySuccess } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import type { WkBusinessSyncStatus } from "@/types/wkBusinessSync";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

function unwrap(res: unknown): WkBusinessSyncStatus {
  return ((res as { data?: WkBusinessSyncStatus }).data ?? res) as WkBusinessSyncStatus;
}

export function useWkBusinessSyncStatus() {
  return useQuery({
    queryKey: WK_BUSINESS_SYNC_QUERY_KEY,
    queryFn: async () => unwrap(await hrmsService.getWkBusinessSyncStatus()),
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
