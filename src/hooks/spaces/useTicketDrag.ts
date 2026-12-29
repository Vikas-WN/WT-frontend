"use client";

import { useState, type DragEvent } from "react";

import type { TicketCard } from "@/types/space";

export interface DropSpot {
  /** The list it would land in. */
  list: string;
  /** Before the card at this place; the number of cards means the end. */
  index: number;
}

/** Before which card of the list the pointer is. */
function indexUnder(list: HTMLElement, pointer: number): number {
  const cards = [...list.querySelectorAll<HTMLElement>(":scope > [data-card]")];
  const at = cards.findIndex((card) => {
    const box = card.getBoundingClientRect();
    return pointer < box.top + box.height / 2;
  });
  return at < 0 ? cards.length : at;
}

/** Dragging a ticket with the mouse, on a board or in the backlog. Fingers and keys use the ticket's own menu, which does the same. */
export function useTicketDrag(onDrop: (card: TicketCard, spot: DropSpot) => void) {
  // UI state: the card in the air, and where it would land.
  const [moving, setMoving] = useState<TicketCard | null>(null);
  const [spot, setSpot] = useState<DropSpot | null>(null);

  const stop = () => {
    setMoving(null);
    setSpot(null);
  };

  return {
    moving,
    spot,
    lift: setMoving,
    stop,
    list: (list: string, allowed: boolean) => ({
      onDragOver: (event: DragEvent<HTMLElement>) => {
        if (!moving || !allowed) return;
        event.preventDefault(); // "you may drop here"
        event.dataTransfer.dropEffect = "move";
        const index = indexUnder(event.currentTarget, event.clientY);
        if (spot?.list !== list || spot.index !== index) setSpot({ list, index });
      },
      onDragLeave: (event: DragEvent<HTMLElement>) => {
        if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) setSpot(null);
      },
      onDrop: (event: DragEvent<HTMLElement>) => {
        event.preventDefault();
        if (moving && allowed) onDrop(moving, { list, index: indexUnder(event.currentTarget, event.clientY) });
        stop();
      },
    }),
  };
}

export type TicketDrag = ReturnType<typeof useTicketDrag>;

/** What makes a card draggable. */
export function dragProps(card: TicketCard, { lift, stop }: { lift: (card: TicketCard) => void; stop: () => void }) {
  return {
    draggable: true,
    onDragStart: (event: DragEvent<HTMLElement>) => {
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", String(card.number)); // Firefox starts no drag without data
      lift(card);
    },
    onDragEnd: stop,
  };
}
