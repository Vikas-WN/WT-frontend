"use client";

import { useState } from "react";

import { BOARD_COPY as COPY, PRIORITY_LABEL } from "@/constants/spaces";
import { useBoardDrag } from "@/hooks/spaces/useBoardDrag";
import { useBoardCards, useMoveCard } from "@/hooks/spaces/useTickets";
import type { BoardColumn, Space, SpaceBoard, TicketCard, TicketFilter } from "@/types/space";
import { cardsIn, lanesOf, placeAt, statusInColumn, ticketName } from "@/utils/spaces";

const LANE_WORDS = { unassigned: COPY.unassigned, noEpic: COPY.noEpic, priorities: PRIORITY_LABEL };

/** One board: its cards in lanes and columns, and the ways to move them. */
export function useBoard(space: Space, board: SpaceBoard, filter: TicketFilter) {
  const cards = useBoardCards(space.key, board.id, filter);
  const move = useMoveCard(space.key, board.id, filter);
  // What a screen reader hears after a move.
  const [said, setSaid] = useState("");

  const lanes = lanesOf(cards.data?.cards ?? [], board.lanes, LANE_WORDS);

  /** Puts the card at a place in a column of its lane. */
  const place = (card: TicketCard, lane: string, column: BoardColumn, index: number) => {
    const status = statusInColumn(space, column, card.status_id);
    if (status === null) return;
    const there = cardsIn(column, lanes.find((one) => one.id === lane)?.cards ?? []);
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
  };

  const drag = useBoardDrag((card, spot) => {
    const column = board.columns.find((one) => one.id === spot.column);
    if (column) place(card, spot.lane, column, spot.index);
  });

  return { cards, lanes, said, drag, place };
}

export type BoardApi = ReturnType<typeof useBoard>;
