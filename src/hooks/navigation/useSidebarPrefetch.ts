"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, type FocusEvent, type PointerEvent } from "react";

/** Warm one destination after a deliberate pause, without loading a whole menu on scroll. */
export function useSidebarPrefetch() {
  const router = useRouter();
  const timer = useRef<number | undefined>(undefined);
  const cancel = () => window.clearTimeout(timer.current);

  // Cancel an outstanding hover when the workspace unmounts.
  useEffect(() => cancel, []);

  const schedule = (event: PointerEvent<HTMLElement> | FocusEvent<HTMLElement>) => {
    if ("pointerType" in event && event.pointerType === "touch") return;
    const link = event.target instanceof Element ? event.target.closest("a") : null;
    if (link && event.relatedTarget instanceof Node && link.contains(event.relatedTarget)) return;
    cancel();
    if (!link || link.origin !== window.location.origin || link.hasAttribute("aria-current")) return;
    const href = link.pathname + link.search;
    timer.current = window.setTimeout(() => router.prefetch(href), 100);
  };

  return { onPointerOver: schedule, onPointerLeave: cancel, onFocus: schedule, onBlur: cancel, onClickCapture: cancel };
}
