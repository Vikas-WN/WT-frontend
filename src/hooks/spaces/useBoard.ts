"use client";

import { useState } from "react";

import { BOARD_COPY as COPY, PRIORITY_LABEL } from "@/constants/spaces";
import { useBoardCards, useMoveCard } from "@/hooks/spaces/useTickets";
import { useTicketDrag } from "@/hooks/spaces/useTicketDrag";
import { useStableActions } from "@/hooks/useStableActions";
import type { BoardColumn, Space, SpaceBoard, TicketCard, TicketFilter } from "@/types/space";
import { cardsIn, lanesOf, placeAt, statusInColumn, ticketName } from "@/utils/spaces";

const LANE_WORDS = { unassigned: COPY.unassigned, noEpic: COPY.noEpic, priorities: PRIORITY_LABEL };

/** The list of cards where a lane and a column meet. */
export const listId = (lane: string, column: number) => `${column}/${lane}`;

/** One board: its cards in lanes and columns, and the ways to move them. */
export function useBoard(space: Space, board: SpaceBoard, filter: TicketFilter, live: boolean, onOpen: (number: number) => void) {
  const cards = useBoardCards(space.key, board.id, filter, live);
  const move = useMoveCard(space.key, board.id, filter);
  // What a screen reader hears after a move, and the card that I dropped myself.
  const [said, setSaid] = useState("");
  const [dropped, setDropped] = useState<number | null>(null);

  const lanes = lanesOf(cards.data?.cards ?? [], board.lanes, LANE_WORDS);
  const laneOf = (card: TicketCard) => lanes.find((lane) => lane.cards.some((one) => one.number === card.number));

  /** Puts the card at a place in a column. It stays in its lane: the lane is what the card is, not a place to drop it. */
  function place(card: TicketCard, column: BoardColumn, index: number) {
    const status = statusInColumn(space, column, card.status_id);
    if (status === null) return;
    const there = cardsIn(column, laneOf(card)?.cards ?? []);
    const from = there.findIndex((one) => one.number === card.number);
    if (from >= 0 && (index === from || index === from + 1)) return; // where it was
    const name = ticketName(space.key, card.number);
    setSaid("");
    move.mutate(
      { number: card.number, status_id: status, ...placeAt(there, index, card.number) },
      {
        onSuccess: () => setSaid(from >= 0 ? COPY.placed(name) : COPY.moved(name, column.name)),
        onError: () => setSaid(COPY.failed),
      },
    );
  }

  const drag = useTicketDrag((card, spot) => {
    const column = board.columns.find((one) => one.id === Number(spot.list.split("/")[0]));
    if (!column) return;
    setDropped(card.number);
    place(card, column, spot.index);
  });

  const actions = useStableActions({
    open: onOpen,
    lift: drag.lift,
    stop: drag.stop,
    place: (card: TicketCard, column: BoardColumn, index: number) => {
      setDropped(null);
      place(card, column, index);
    },
  });

  return { cards, lanes, said, drag, dropped, actions };
}

export type BoardApi = ReturnType<typeof useBoard>;
export type BoardActions = BoardApi["actions"];
