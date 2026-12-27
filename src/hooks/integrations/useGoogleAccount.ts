"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { GOOGLE_ACCOUNT_COPY as COPY, GOOGLE_ACCOUNT_QUERY_KEYS as KEYS } from "@/constants/googleAccount";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { googleAccountService as service } from "@/services/googleAccount.service";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

const showFailure = (error: unknown) => showErrorToast(toUserFriendlyApiErrorMessage(error, COPY.failed));

export function useGoogleAccount() {
  return useQuery({ queryKey: KEYS.status, queryFn: async () => (await service.status()).data });
}

/** Leaves WebTrak for Google's own page, where the person chooses what to allow. */
export function useConnectGoogle() {
  return useMutation({ mutationFn: service.start, onSuccess: ({ data }) => window.location.assign(data.url), onError: showFailure });
}

export function useDisconnectGoogle() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: service.disconnect,
    onSuccess: () => showSuccessToast(COPY.disconnected),
    onError: showFailure,
    onSettled: () => client.invalidateQueries({ queryKey: KEYS.status }),
  });
}

/** Google's code works once. As a query, it is sent once even when React mounts the page twice. */
export function useFinishGoogle(code: string, state: string) {
  const client = useQueryClient();
  return useQuery({
    queryKey: KEYS.finish(state),
    queryFn: async () => {
      const { data } = await service.finish({ code, state });
      client.setQueryData(KEYS.status, data);
      return data;
    },
    enabled: Boolean(code && state),
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
