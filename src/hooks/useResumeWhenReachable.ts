"use client";

import { useEffect, type RefObject } from "react";

/**
 * Runs `resume` once the browser is back online or the app returns to the front, but only while `pendingRef` is set.
 *
 * Used on the login page: an app opened without a network cannot tell whether its session is still valid, so it shows
 * the sign-in form and checks again here instead of making the person sign in.
 */
export function useResumeWhenReachable(pendingRef: RefObject<boolean>, resume: () => unknown): void {
  // An effect because these are browser events, not something a render can observe.
  useEffect(() => {
    const onReachable = () => {
      if (document.visibilityState === "hidden" || !pendingRef.current) return;
      pendingRef.current = false;
      void resume();
    };
    window.addEventListener("online", onReachable);
    document.addEventListener("visibilitychange", onReachable);
    return () => {
      window.removeEventListener("online", onReachable);
      document.removeEventListener("visibilitychange", onReachable);
    };
  }, [pendingRef, resume]);
}
