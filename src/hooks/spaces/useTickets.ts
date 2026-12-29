"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";

import type { ApiEnvelope } from "@/api/httpClient";
import { BOARD_COPY, BOARD_REFRESH_MS, SPACE_EPICS_SIZE, SPACE_QUERY_KEYS, TICKET_COPY } from "@/constants/spaces";
import { caughtUp, follow, putOnBoards } from "@/hooks/spaces/spaceNews";
import { showErrorToast } from "@/lib/toast";
import { spaceService } from "@/services/space.service";
import type { BoardView, CardMove, Space, Ticket, TicketCard, TicketFilter, TicketInput } from "@/types/space";
import { afterMove, afterMoveTotals, EMPTY_TICKET_FILTER } from "@/utils/spaces";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

/** After a change of my own: the boards take the answer over, and only what can't take it is fetched again. */
export function refreshLists(client: QueryClient, key: string, cards: readonly TicketCard[] = []) {
  const again = putOnBoards(client, key, cards);
  const boards = follow(key).live && cards.length > 0 ? again : [SPACE_QUERY_KEYS.boards(key)];
  boards.forEach((queryKey) => void client.invalidateQueries({ queryKey }));
  void client.invalidateQueries({ queryKey: SPACE_QUERY_KEYS.backlogs(key) });
  void client.invalidateQueries({ queryKey: SPACE_QUERY_KEYS.reports(key), refetchType: "none" });
  void client.invalidateQueries({ queryKey: SPACE_QUERY_KEYS.searches(key) });
  void client.invalidateQueries({ queryKey: SPACE_QUERY_KEYS.list });
}

export function useBoardCards(key: string, board: number, filter: TicketFilter, live: boolean) {
  const client = useQueryClient();
  return useQuery({
    queryKey: SPACE_QUERY_KEYS.cards(key, board, filter),
    queryFn: async ({ signal }) => {
      const ask = async () => caughtUp(client, key, board, filter, (await spaceService.cards(key, board, filter, signal, follow(key).news.known)).data);
      const first = await ask();
      return (first.again ? await ask() : first).view;
    },
    placeholderData: keepPreviousData,
    refetchInterval: live ? false : BOARD_REFRESH_MS,
    refetchOnWindowFocus: true,
  });
}

export function useTicketSearch(key: string, filter: TicketFilter, page: number) {
  return useQuery({
    queryKey: SPACE_QUERY_KEYS.search(key, filter, page),
    queryFn: async ({ signal }) => (await spaceService.search(key, filter, page, signal)).data,
    placeholderData: keepPreviousData,
  });
}

/** The newest epics, to pick one from. */
export function useEpics(space: Space) {
  const types = space.work_types.filter((type) => type.level === "EPIC").map((type) => type.id);
  return useQuery({
    queryKey: SPACE_QUERY_KEYS.epics(space.key),
    queryFn: async ({ signal }) => (await spaceService.search(space.key, { ...EMPTY_TICKET_FILTER, types }, 0, signal, SPACE_EPICS_SIZE)).data.items,
    enabled: types.length > 0,
  });
}

export function useTicket(key: string, number: number) {
  return useQuery({ queryKey: SPACE_QUERY_KEYS.ticket(key, number), queryFn: async () => (await spaceService.ticket(key, number)).data, refetchOnWindowFocus: true });
}

export function useCreateTicket(key: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: TicketInput) => (await spaceService.createTicket(key, input)).data,
    onSuccess: (ticket) => {
      client.setQueryData(SPACE_QUERY_KEYS.ticket(key, ticket.number), ticket);
      if (ticket.parent) void client.invalidateQueries({ queryKey: SPACE_QUERY_KEYS.ticket(key, ticket.parent.number) });
      refreshLists(client, key, [ticket]);
      // The key is fixed from the first ticket on.
      if (ticket.number === 1) void client.invalidateQueries({ queryKey: SPACE_QUERY_KEYS.space(key) });
    },
    onError: (error) => showErrorToast(toUserFriendlyApiErrorMessage(error, TICKET_COPY.failed)),
  });
}

/** Any change to one ticket. The answer is the whole ticket. After a refusal the newest version is fetched. */
export function useChangeTicket(key: string, number: number) {
  const client = useQueryClient();
  const queryKey = SPACE_QUERY_KEYS.ticket(key, number);
  return useMutation({
    // One after the other: each change names the version the one before it made.
    scope: { id: `ticket-${key}-${number}` },
    mutationFn: async (change: (version: number) => Promise<ApiEnvelope<Ticket>>) =>
      (await change(client.getQueryData<Ticket>(queryKey)?.version ?? 0)).data,
    onSuccess: (ticket) => {
      client.setQueryData(queryKey, ticket);
      refreshLists(client, key, [ticket]);
    },
    onError: (error) => {
      showErrorToast(toUserFriendlyApiErrorMessage(error, TICKET_COPY.failed));
      void client.invalidateQueries({ queryKey });
    },
  });
}

export type ChangeTicket = ReturnType<typeof useChangeTicket>;

/** Moving a card shows at once, and goes back when the server refuses. */
export function useMoveCard(key: string, board: number, filter: TicketFilter) {
  const client = useQueryClient();
  const queryKey = SPACE_QUERY_KEYS.cards(key, board, filter);
  const scope = `board-${key}-${board}`;
  return useMutation({
    mutationKey: [scope],
    scope: { id: scope },
    mutationFn: async (move: CardMove) => {
      const card = client.getQueryData<BoardView>(queryKey)?.cards.find((one) => one.number === move.number);
      return (await spaceService.moveTicket(key, card?.version ?? 0, move)).data.cards[0];
    },
    onMutate: async (move) => {
      await client.cancelQueries({ queryKey });
      client.setQueryData<BoardView>(queryKey, (view) => {
        const from = view?.cards.find((one) => one.number === move.number)?.status_id;
        return view && from !== undefined ? { ...view, cards: afterMove(view.cards, move), totals: afterMoveTotals(view.totals, from, move.status_id) } : view;
      });
    },
    onSuccess: (card) => {
      client.setQueryData<BoardView>(queryKey, (view) => view && { ...view, cards: view.cards.map((one) => (one.number === card.number ? { ...one, version: card.version } : one)) });
      void client.invalidateQueries({ queryKey: SPACE_QUERY_KEYS.ticket(key, card.number) });
    },
    onError: (error) => showErrorToast(toUserFriendlyApiErrorMessage(error, BOARD_COPY.failed)),
    onSettled: (card) => {
      // While other cards are still on their way, fetching would show them at their old place for a moment.
      if (client.isMutating({ mutationKey: [scope] }) <= 1) refreshLists(client, key, card ? [card] : []);
    },
  });
}
