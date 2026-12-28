"use client";

import { useMemo } from "react";

import { useHomeTime } from "@/hooks/dashboard/useHomeTime";
import { daysToCheck, groupMissingDays, type MissingKind } from "@/utils/home/missingHours";

/** My past working days since last Monday that are short of their usual hours. Null until everything it depends on has loaded. */
export function useMissingHours(enabled: boolean, today: Date): Record<MissingKind, Date[]> | null {
  const { dayOf } = useHomeTime(today);
  return useMemo(() => {
    if (!enabled || !dayOf) return null;
    return groupMissingDays(
      daysToCheck(today).map((date) => {
        const day = dayOf(date);
        return { date, usualHours: day.usualHours, loggedHours: day.approvedHours + day.pendingHours, draftHours: day.draftHours, rejected: day.rejectedCount > 0 };
      })
    );
  }, [enabled, dayOf, today]);
}
