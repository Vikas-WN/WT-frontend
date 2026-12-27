"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { startWave, type SubmitWave } from "@/utils/timelog/submitWave";

/** Long enough for the last part (the week bar) to finish. */
const WAVE_MS = 2400;

/** The short time after a confirmed submit in which the submitted entries, ring, calendar day and week bar change in turn. */
export function useSubmitWave() {
  // UI state: the submit being played, if any.
  const [wave, setWave] = useState<SubmitWave | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Side effect: no state change after the page is gone.
  useEffect(() => () => clearTimeout(timer.current), []);

  /** Call once the server has accepted the submit, before the lists reload. */
  const begin = useCallback((dateKey: string, entries: readonly { id: number; status: string }[]) => {
    clearTimeout(timer.current);
    setWave(startWave(dateKey, entries));
  }, []);
  /** Call when the lists have reloaded: from here the change is on screen. */
  const settle = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setWave(null), WAVE_MS);
  }, []);

  return { wave, begin, settle };
}
