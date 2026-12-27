"use client";

import { useEffect } from "react";

/**
 * Opening a link such as /developers/errors#dates: the browser looks for the heading while the session is still being
 * checked, before the page exists. An effect scrolls to it once the page is there.
 */
export function useScrollToHash() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ block: "start" });
  }, []);
}
