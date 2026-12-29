"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { ApiEnvelope } from "@/api/httpClient";
import { CLIENT_PEOPLE_COPY as COPY, CLIENT_PEOPLE_QUERY_KEY } from "@/constants/clientPeople";
import { showErrorToast } from "@/lib/toast";
import { clientPeopleService } from "@/services/clientPeople.service";
import type { ClientPeople } from "@/types/clientPeople";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

export function useClientPeople() {
  return useQuery({ queryKey: CLIENT_PEOPLE_QUERY_KEY, queryFn: async () => (await clientPeopleService.list()).data });
}

const onError = (error: unknown) => showErrorToast(toUserFriendlyApiErrorMessage(error, COPY.failed));

/** Any change to someone's account or allocations. The answer is the new list. */
export function useChangeClientPeople() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (change: () => Promise<ApiEnvelope<ClientPeople>>) => (await change()).data,
    onSuccess: (people) => client.setQueryData(CLIENT_PEOPLE_QUERY_KEY, people),
    onError,
  });
}

export function useInviteAgain() {
  return useMutation({ mutationFn: (userId: number) => clientPeopleService.invite(userId), onError });
}
