"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useRouter } from "next/navigation";

import type { ApiEnvelope } from "@/api/httpClient";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { DELETE_SPACE_COPY, SPACE_QUERY_KEYS, SPACES_COPY, SPACES_FRESH_MS } from "@/constants/spaces";
import { useAuth } from "@/context/AuthContext";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { spaceService } from "@/services/space.service";
import type { Space, SpaceInput } from "@/types/space";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

export function useSpaceList(enabled = true) {
  return useQuery({ queryKey: SPACE_QUERY_KEYS.list, queryFn: async () => (await spaceService.list()).data, enabled, staleTime: SPACES_FRESH_MS });
}

/** Whether "Spaces" belongs in the menu: I am in one, or may create one. */
export function useSpacesShown(): boolean {
  const { user } = useAuth();
  const list = useSpaceList(Boolean(user));
  return list.data?.enabled ?? false;
}

/** The space of a project, or the offer to create it. Both undefined for someone who can do neither. */
export function useProjectSpace(projectCode: string) {
  const { data } = useSpaceList();
  const ofProject = (one: { project_code: string }) => one.project_code === projectCode;
  return { space: data?.spaces.find(ofProject), choice: data?.can_create.find(ofProject) };
}

export function useSpace(key: string) {
  return useQuery({ queryKey: SPACE_QUERY_KEYS.space(key), queryFn: async () => (await spaceService.get(key)).data });
}

export function useCreateSpace() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: SpaceInput) => (await spaceService.create(input)).data,
    onSuccess: (space) => {
      client.setQueryData(SPACE_QUERY_KEYS.space(space.key), space);
      return client.invalidateQueries({ queryKey: SPACE_QUERY_KEYS.list });
    },
    onError: (error) => showErrorToast(toUserFriendlyApiErrorMessage(error, SPACES_COPY.failed)),
  });
}

/** Any change to how the space is set up. The answer is the whole space, so nothing has to be fetched again but the cards. */
export function useChangeSpace() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (change: () => Promise<ApiEnvelope<Space>>) => (await change()).data,
    onSuccess: (space) => {
      client.setQueryData(SPACE_QUERY_KEYS.space(space.key), space);
      void client.invalidateQueries({ queryKey: SPACE_QUERY_KEYS.boards(space.key) });
      void client.invalidateQueries({ queryKey: SPACE_QUERY_KEYS.searches(space.key) });
      void client.invalidateQueries({ queryKey: SPACE_QUERY_KEYS.backlogs(space.key) });
      void client.invalidateQueries({ queryKey: SPACE_QUERY_KEYS.reports(space.key) });
      void client.invalidateQueries({ queryKey: SPACE_QUERY_KEYS.list });
    },
    onError: (error) => showErrorToast(toUserFriendlyApiErrorMessage(error, SPACES_COPY.failed)),
  });
}

/** Deletes the space for good and leaves its page. */
export function useDeleteSpace(key: string) {
  const client = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: (confirm: string) => spaceService.remove(key, confirm),
    onSuccess: () => {
      showSuccessToast(DELETE_SPACE_COPY.done);
      router.replace(DASHBOARD_ROUTES.spaces);
      return client.invalidateQueries({ queryKey: SPACE_QUERY_KEYS.list });
    },
    onError: (error) => showErrorToast(toUserFriendlyApiErrorMessage(error, SPACES_COPY.failed)),
  });
}

/** Takes a person off the space. Answers null when that was me and I can't see it any more. */
export function useRemoveMember(key: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (userId: number) => (await spaceService.removeMember(key, userId)).data ?? null,
    onSuccess: (space) => {
      if (space) client.setQueryData(SPACE_QUERY_KEYS.space(space.key), space);
      void client.invalidateQueries({ queryKey: SPACE_QUERY_KEYS.list });
    },
    onError: (error) => showErrorToast(toUserFriendlyApiErrorMessage(error, SPACES_COPY.failed)),
  });
}
