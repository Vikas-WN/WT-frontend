"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * A thin brand-coloured bar at the top that starts when you click an in-app link and finishes when the new page
 * has arrived — so navigation never feels like nothing happened.
 */
export function RouteProgress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const route = `${pathname}?${search}`;
  // Remember the originating page only for navigations that last long enough to show the bar.
  const [origin, setOrigin] = useState<string | null>(null);

  // Side effect: a document-level click listener notices link clicks that will navigate within the app.
  useEffect(() => {
    let pending: number | undefined;
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      // A cached route can finish in a frame. Don't flash the bar on those clicks.
      window.clearTimeout(pending);
      pending = window.setTimeout(() => setOrigin(route), 120);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      window.clearTimeout(pending);
      document.removeEventListener("click", onClick, true);
    };
  }, [route]);

  if (origin === null) return null;
  const state = origin === route ? "running" : "done";
  const finish = () => setOrigin(null);
  return <div className="wt-route-progress" data-state={state} onAnimationEnd={finish} aria-hidden />;
}
