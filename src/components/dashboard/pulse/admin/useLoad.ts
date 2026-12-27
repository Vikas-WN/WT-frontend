"use client";

import { useEffect, useState } from "react";

export type Load<T> = { status: "loading" | "done" | "error"; data: T | null };

/** A small fetch-on-deps hook for the HR Pulse screens. While a new load is in flight the previous data stays
 *  available (status "loading"), so lists don't blank out between months. */
export function useLoad<T>(fn: (signal: AbortSignal) => Promise<T>, deps: unknown[] = []): Load<T> {
  const key = JSON.stringify(deps);
  const [state, setState] = useState<{ key: string | null; status: "done" | "error"; data: T | null }>({ key: null, status: "done", data: null });
  useEffect(() => {
    let alive = true;
    const controller = new AbortController();
    void (async () => {
      try {
        const data = await fn(controller.signal);
        if (alive) setState({ key, status: "done", data });
      } catch {
        if (alive) setState({ key, status: "error", data: null });
      }
    })();
    return () => {
      alive = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state.key === key ? { status: state.status, data: state.data } : { status: "loading", data: state.data };
}
