"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { flyRequestPass, takeRequestPass, type RequestPass } from "@/lib/requestFlight";
import { arrivedIds, type Expectation } from "@/utils/requests/requestArrival";
import { resolveUserRequestId } from "@/utils/userRequest";

/** Long enough for the row's arrival to finish. */
const ARRIVAL_MS = 2600;

/**
 * Sending a request: `prepare` before the call, `sent` once the server has accepted it. The request then flies to the
 * list, and its row arrives highlighted when the list next shows it. A refused request plays nothing.
 */
export function useRequestSend(rows: ReadonlyArray<Record<string, unknown>>, listVisible: boolean) {
  // UI state: what was on the list when the last request was sent, until its row has been seen.
  const [expected, setExpected] = useState<Expectation | null>(null);
  const pass = useRef<RequestPass | null>(null);
  const ids = useMemo(() => rows.map(resolveUserRequestId).filter(Boolean), [rows]);
  const freshIds = useMemo(() => arrivedIds(expected, ids), [expected, ids]);
  const seen = listVisible && freshIds.length > 0;

  // Side effect: once the row has been on screen for its arrival, it is an ordinary row again.
  useEffect(() => {
    if (!seen) return;
    const timer = setTimeout(() => setExpected(null), ARRIVAL_MS);
    return () => clearTimeout(timer);
  }, [seen]);

  const prepare = useCallback(() => {
    pass.current = takeRequestPass();
  }, []);
  const sent = useCallback((updatedId?: string) => {
    // The next frame shows the emptied form; the pass leaves from there.
    const leaving = pass.current;
    pass.current = null;
    requestAnimationFrame(() =>
      flyRequestPass(leaving, () => setExpected({ known: ids, updatedId: updatedId || undefined }))
    );
  }, [ids]);

  return { freshIds, waiting: expected !== null && !listVisible, prepare, sent };
}
