"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { BOARD_REFRESH_MS, SPACE_QUERY_KEYS, SPACE_REPORT_FRESH_MS, SPRINT_COPY } from "@/constants/spaces";
import { follow } from "@/hooks/spaces/spaceNews";
import { refreshLists } from "@/hooks/spaces/useTickets";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import { showErrorToast } from "@/lib/toast";
import { spaceService } from "@/services/space.service";
import type { Backlog, PlanMove, Space, TicketFilter } from "@/types/space";
import { afterPlan } from "@/utils/sprints";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

/** The open sprints and the backlog, with their tickets. */
export function useBacklog(key: string, filter: TicketFilter, live: boolean) {
  return useQuery({
    queryKey: SPACE_QUERY_KEYS.backlog(key, filter),
    queryFn: async ({ signal }) => (await spaceService.backlog(key, filter, signal, follow(key).news.known)).data,
    placeholderData: keepPreviousData,
    refetchInterval: live ? false : BOARD_REFRESH_MS,
    refetchOnWindowFocus: true,
  });
}

/** Moving tickets between sprints shows at once, and goes back when the server refuses. */
export function usePlan({ key, statuses }: Pick<Space, "key" | "statuses">, filter: TicketFilter) {
  const client = useQueryClient();
  const queryKey = SPACE_QUERY_KEYS.backlog(key, filter);
  const finished = new Set(statuses.filter((status) => status.category === "DONE").map((status) => status.id));
  return useMutation({
    scope: { id: `plan-${key}` },
    mutationFn: async (move: PlanMove) => (await spaceService.plan(key, move)).data,
    onMutate: async (move) => {
      await client.cancelQueries({ queryKey });
      const before = client.getQueryData<Backlog>(queryKey);
      if (before) client.setQueryData<Backlog>(queryKey, { ...before, sections: afterPlan(before.sections, move, finished) });
      return before;
    },
    onSuccess: ({ cards }) => {
      cards.forEach((card) => void client.invalidateQueries({ queryKey: SPACE_QUERY_KEYS.ticket(key, card.number) }));
      refreshLists(client, key, cards);
    },
    onError: (error, _move, before) => {
      if (before) client.setQueryData(queryKey, before);
      void client.invalidateQueries({ queryKey });
      showErrorToast(toUserFriendlyApiErrorMessage(error, SPRINT_COPY.failed));
    },
  });
}

export function useSpaceReport(key: string) {
  return useQuery({ queryKey: SPACE_QUERY_KEYS.report(key), queryFn: async ({ signal }) => (await spaceService.report(key, signal)).data, staleTime: SPACE_REPORT_FRESH_MS });
}

export function useSprintReport(key: string, sprint: number | null) {
  return useQuery({
    queryKey: SPACE_QUERY_KEYS.sprintReport(key, sprint ?? 0),
    queryFn: async ({ signal }) => (await spaceService.sprintReport(key, sprint ?? 0, signal)).data,
    enabled: sprint !== null,
    staleTime: SPACE_REPORT_FRESH_MS,
    placeholderData: keepPreviousData,
  });
}

/** People of a space by name, for one with more people than are sent with it. */
export function useSpacePeople(key: string, typed: string, enabled: boolean) {
  const q = useSearchTerm(typed);
  return useQuery({
    queryKey: SPACE_QUERY_KEYS.people(key, q),
    queryFn: async ({ signal }) => (await spaceService.people(key, q, signal)).data.people,
    enabled: enabled && q !== "",
    placeholderData: keepPreviousData,
  });
}
