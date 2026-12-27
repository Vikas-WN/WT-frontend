"use client";

import { useLayoutEffect, useRef } from "react";

import { motionAllowed } from "@/lib/motionAllowed";

const GLIDE = { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };

/** When rows are added, removed or re-ordered, the others glide to their new place instead of jumping. */
export function useListGlide<T extends HTMLElement>(order: string) {
  const list = useRef<T>(null);
  const tops = useRef(new Map<string, number>());

  // Side effect: positions exist only in the DOM, and must be compared before the browser paints.
  useLayoutEffect(() => {
    // The table can be away while the page is busy; the positions are kept until it is back.
    if (!list.current) return;
    const next = new Map<string, number>();
    list.current.querySelectorAll<HTMLElement>("[data-leave-request-id]").forEach((row) => {
      const id = row.dataset.leaveRequestId ?? "";
      const before = tops.current.get(id);
      next.set(id, row.offsetTop);
      if (before === undefined || before === row.offsetTop || !motionAllowed()) return;
      row.animate([{ transform: `translateY(${before - row.offsetTop}px)` }, { transform: "none" }], GLIDE);
    });
    tops.current = next;
  }, [order]);

  return list;
}
