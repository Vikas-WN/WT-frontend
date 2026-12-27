"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { KEY_SHARE_QUERY_KEYS } from "@/constants/keyShare";
import { keyShareService } from "@/services/keyShare.service";
import type { ShareKeyDraft, ShareKeyRequest } from "@/types/keyShare";

export function useKeyShares(appId: number) {
  return useQuery({ queryKey: KEY_SHARE_QUERY_KEYS.list(appId), queryFn: () => keyShareService.list(appId) });
}

export function useShareKey(appId: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (request: ShareKeyRequest) => keyShareService.share(appId, request),
    gcTime: 0, // the answer holds the access code: forget it with the dialog
    onSettled: () => client.invalidateQueries({ queryKey: KEY_SHARE_QUERY_KEYS.list(appId) }),
  });
}

export function useShareEmailPreview(appId: number) {
  return useMutation({ mutationFn: (draft: ShareKeyDraft) => keyShareService.previewEmail(appId, draft) });
}

export function useCancelKeyShare(appId: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (shareId: number) => keyShareService.cancel(appId, shareId),
    onSettled: () => client.invalidateQueries({ queryKey: KEY_SHARE_QUERY_KEYS.list(appId) }),
  });
}
