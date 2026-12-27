"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { CELEBRATION_COPY as COPY, CELEBRATION_DIALOG_COPY as DIALOG, CELEBRATION_QUERY_KEYS as KEYS } from "@/constants/celebrationPosts";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { celebrationPostsService as service } from "@/services/celebrationPosts.service";
import type { CelebrationChannel, CelebrationChannelChange, CelebrationOccasion } from "@/types/celebrationPosts";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

const showFailure = (error: unknown) => showErrorToast(toUserFriendlyApiErrorMessage(error, COPY.failed));

export function useUpcomingCelebrations() {
  return useQuery({ queryKey: KEYS.upcoming, queryFn: async () => (await service.upcoming()).data });
}

export function useCelebrationChannels(enabled: boolean) {
  return useQuery({ queryKey: KEYS.channels, queryFn: async () => (await service.channels()).data, enabled });
}

/** Also refreshes after a failure: "already posted" means this copy is out of date. */
function useRefresh() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: KEYS.all });
}

export function useSaveWords() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: ({ one, words, authorId }: { one: CelebrationOccasion; words: string; authorId?: number }) => service.saveWords(one, words, authorId),
    onSuccess: () => showSuccessToast(DIALOG.saved),
    onError: showFailure,
    onSettled: refresh,
  });
}

export function useSkipCelebration() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: ({ one, skipped }: { one: CelebrationOccasion; skipped: boolean }) => service.skip(one, skipped),
    onSuccess: (_, { skipped }) => showSuccessToast(skipped ? DIALOG.skipped : DIALOG.restored),
    onError: showFailure,
    onSettled: refresh,
  });
}

export function usePreviewCelebration() {
  return useMutation({ mutationFn: service.preview, onSuccess: (_, { to }) => showSuccessToast(COPY.testSent[to]), onError: showFailure });
}

export function useSaveChannel(before: CelebrationChannel) {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (after: CelebrationChannelChange) => service.saveChannel(after),
    onSuccess: (_, after) => showSuccessToast(after.enabled === before.enabled ? COPY.spaceSaved : after.enabled ? COPY.startsTomorrow : COPY.turnedOff),
    onError: showFailure,
    onSettled: refresh,
  });
}
