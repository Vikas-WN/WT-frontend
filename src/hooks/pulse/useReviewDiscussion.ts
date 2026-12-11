"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/api/error";
import { PULSE_DISCUSSION_POLL_MS, PULSE_QUERY_KEYS } from "@/constants/pulse";
import { notifyError } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

/** The managers' discussion of one review. Re-read while it is open and the tab is visible; once decided it is a
 *  read-only record and is not polled. */
export function useReviewDiscussion(submissionId: number) {
  return useQuery({
    queryKey: PULSE_QUERY_KEYS.discussion(submissionId),
    queryFn: () => hrmsService.getReviewDiscussion(submissionId),
    refetchInterval: (query) => (query.state.data?.open === false ? false : PULSE_DISCUSSION_POLL_MS),
    refetchIntervalInBackground: false,
  });
}

export function usePostReviewDiscussionMessage(submissionId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => hrmsService.postReviewDiscussionMessage(submissionId, body),
    // The response is the whole thread, so show it straight away instead of waiting for the next poll.
    // A poll already in flight read the thread before this message; cancel it so it can't replace the newer thread.
    onSuccess: async (thread) => {
      await queryClient.cancelQueries({ queryKey: PULSE_QUERY_KEYS.discussion(submissionId) });
      queryClient.setQueryData(PULSE_QUERY_KEYS.discussion(submissionId), thread);
    },
    onError: (error) => {
      notifyError(toUserFriendlyApiErrorMessage(error, error instanceof ApiError ? error.message : "Couldn't send your message."));
      // A 409 means a colleague just decided the review: refresh so the thread shows as closed.
      void queryClient.invalidateQueries({ queryKey: PULSE_QUERY_KEYS.discussion(submissionId) });
    },
  });
}
