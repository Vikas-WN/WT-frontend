"use client";

import { useLayoutEffect, useRef } from "react";

import { motionAllowed } from "@/lib/motionAllowed";

/** More than this moving at once is a new board, not a move. */
const MOST = 40;
const GLIDE = { duration: 220, easing: "cubic-bezier(0.2, 0, 0, 1)" };

/** Cards glide to their new place when `order` changes, so the eye can follow what a colleague moved. `skip`: the one I dropped myself is already there. */
export function useGlide(order: unknown, skip: number | null) {
  const box = useRef<HTMLDivElement>(null);
  const places = useRef(new Map<string, { x: number; y: number }>());

  // Reads where the cards are drawn, which only the page itself knows.
  useLayoutEffect(() => {
    const board = box.current;
    if (!board) return;
    const from = board.getBoundingClientRect();
    const before = places.current;
    const now = new Map<string, { x: number; y: number }>();
    const moved: { card: HTMLElement; x: number; y: number }[] = [];
    for (const card of board.querySelectorAll<HTMLElement>("[data-card]")) {
      const number = card.dataset.card ?? "";
      const at = card.getBoundingClientRect();
      const place = { x: at.left - from.left + board.scrollLeft, y: at.top - from.top + board.scrollTop };
      now.set(number, place);
      const old = before.get(number);
      if (old && number !== String(skip) && (Math.abs(old.x - place.x) > 1 || Math.abs(old.y - place.y) > 1)) moved.push({ card, x: old.x - place.x, y: old.y - place.y });
    }
    places.current = now;
    if (moved.length > MOST || !motionAllowed()) return;
    for (const { card, x, y } of moved) card.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], GLIDE);
    // `skip` belongs to the change of order it came with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order]);

  return box;
}
