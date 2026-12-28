"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { arrivedIds, type Expectation } from "@/utils/requests/requestArrival";
import { resolveUserRequestId } from "@/utils/userRequest";

/** Long enough for the row's arrival to finish. */
const ARRIVAL_MS = 2600;

/**
 * Call `sent` once the server has accepted a request: its row arrives highlighted when the list next shows it.
 * A refused request plays nothing.
 */
export function useRequestSend(rows: ReadonlyArray<Record<string, unknown>>, listVisible: boolean) {
  // UI state: what was on the list when the last request was sent, until its row has been seen.
  const [expected, setExpected] = useState<Expectation | null>(null);
  const ids = useMemo(() => rows.map(resolveUserRequestId).filter(Boolean), [rows]);
  const freshIds = useMemo(() => arrivedIds(expected, ids), [expected, ids]);
  const seen = listVisible && freshIds.length > 0;

  // Side effect: once the row has been on screen for its arrival, it is an ordinary row again.
  useEffect(() => {
    if (!seen) return;
    const timer = setTimeout(() => setExpected(null), ARRIVAL_MS);
    return () => clearTimeout(timer);
  }, [seen]);

  const sent = useCallback((updatedId?: string) => {
    setExpected({ known: ids, updatedId: updatedId || undefined });
  }, [ids]);

  return { freshIds, sent };
}
