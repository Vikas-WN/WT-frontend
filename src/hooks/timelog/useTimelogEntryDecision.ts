"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { TIMELOG_REVIEW_COPY as COPY, TIMELOG_REVIEW_INVALIDATE } from "@/constants/timelogReview";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { hrmsService } from "@/services/hrms.service";
import type { TimelogDecision } from "@/types/timelogReview";

/** Approve or reject one submitted entry. Managers, and HR/Admin when the manager has not acted (the API enforces who). */
export function useTimelogEntryDecision(timelogId: number) {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({ status, remark }: { status: TimelogDecision; remark?: string }) =>
      hrmsService.updateTimelogStatus({ timelog_id: timelogId, status, manager_comment: remark ?? null }),
    onSuccess: (_, { status }) => showSuccessToast(status === "APPROVED" ? COPY.entryApproved : COPY.entryRejected),
    onError: () => showErrorToast(COPY.failed),
    onSettled: () => client.invalidateQueries({ predicate: ({ queryKey }) => TIMELOG_REVIEW_INVALIDATE.test(String(queryKey[0])) }),
  });
  return {
    approve: () => mutation.mutate({ status: "APPROVED" }),
    reject: (remark: string) => mutation.mutate({ status: "REJECTED", remark }),
    busy: mutation.isPending,
  };
}
