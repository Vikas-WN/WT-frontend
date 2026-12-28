"use client";

import { useEffect, useState } from "react";

import { formatLocalTimeInZone } from "@/utils/userPreferences";

const TICK_MS = 30_000;

/** The time right now in a timezone, so people can check their choice before they save it. */
export function useZoneClock(timezone: string): string {
  // The last formatted time; it only changes with the clock below.
  const [clock, setClock] = useState(() => formatLocalTimeInZone(timezone));
  // A timer is outside React, so it needs an effect.
  useEffect(() => {
    const tick = () => setClock(formatLocalTimeInZone(timezone));
    tick();
    const id = window.setInterval(tick, TICK_MS);
    return () => window.clearInterval(id);
  }, [timezone]);
  return clock;
}
