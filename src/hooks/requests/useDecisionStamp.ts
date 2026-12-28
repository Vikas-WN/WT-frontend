"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const STAMP_MS = 1800;

/** The request whose decision the server has just accepted, for as long as its stamp plays. */
export function useDecisionStamp() {
  // UI state: the decision being stamped, if any.
  const [decision, setDecision] = useState<{ id: string; status: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Side effect: no state change after the page is gone.
  useEffect(() => () => clearTimeout(timer.current), []);

  const stamp = useCallback((id: string, status: string) => {
    clearTimeout(timer.current);
    setDecision({ id, status });
    timer.current = setTimeout(() => setDecision(null), STAMP_MS);
  }, []);
  const stampOf = (id: string) => (decision && decision.id === id ? decision.status : undefined);

  return { stamp, stampOf, stampedId: decision?.id ?? "" };
}
