"use client";

import { useState } from "react";

import { toggleFilters, type Filters } from "@/utils/analytics/crossFilter";

/** What was picked in the charts of one view. */
export function useChartFilters() {
  // UI state: filters live only as long as the view is open.
  const [filters, setFilters] = useState<Filters>({});
  return {
    filters,
    toggle: (picked: Filters) => setFilters((current) => toggleFilters(current, picked)),
    /** Picks these and lets go of the others named, such as the week when a single day is picked. */
    replace: (picked: Filters, dropped: readonly string[]) =>
      setFilters((current) => toggleFilters(Object.fromEntries(Object.entries(current).filter(([dimension]) => dimension in picked || !dropped.includes(dimension))), picked)),
    clear: () => setFilters({}),
  };
}
export type ChartFilters = ReturnType<typeof useChartFilters>;
