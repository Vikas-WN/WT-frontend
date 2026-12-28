"use client";

import { useState, type DragEvent } from "react";

import type { TicketCard } from "@/types/space";

export interface DropSpot {
  lane: string;
  column: number;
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

/** Dragging a card with the mouse. Fingers and keys use the card's own menu, which does the same. */
export function useBoardDrag(onDrop: (card: TicketCard, spot: DropSpot) => void) {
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
    card: (card: TicketCard) => ({
      draggable: true,
      onDragStart: (event: DragEvent<HTMLElement>) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(card.number)); // Firefox starts no drag without data
        setMoving(card);
      },
      onDragEnd: stop,
    }),
    list: (lane: string, column: number, allowed: boolean) => ({
      onDragOver: (event: DragEvent<HTMLElement>) => {
        if (!moving || !allowed) return;
        event.preventDefault(); // "you may drop here"
        event.dataTransfer.dropEffect = "move";
        const index = indexUnder(event.currentTarget, event.clientY);
        if (spot?.lane !== lane || spot.column !== column || spot.index !== index) setSpot({ lane, column, index });
      },
      onDragLeave: (event: DragEvent<HTMLElement>) => {
        if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) setSpot(null);
      },
      onDrop: (event: DragEvent<HTMLElement>) => {
        event.preventDefault();
        if (moving && allowed) onDrop(moving, { lane, column, index: indexUnder(event.currentTarget, event.clientY) });
        stop();
      },
    }),
  };
}

export type BoardDrag = ReturnType<typeof useBoardDrag>;
