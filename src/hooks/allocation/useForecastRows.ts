"use client";

import { useMemo, useState } from "react";

import { useClientPagination } from "@/hooks/useClientPagination";
import type { AllocationItem, AllocationRecord } from "@/types/allocationView";
import { toAllocationItems } from "@/utils/allocationItems";
import { bySoonestEnd } from "@/utils/allocationTimeline";

function sortItems(items: AllocationItem[], sortId: string): AllocationItem[] {
  if (sortId === "end_asc") return bySoonestEnd(items);
  const key = sortId.startsWith("project") ? "project" : "name";
  const sorted = [...items].sort((a, b) => a[key].localeCompare(b[key]));
  return sortId.endsWith("_desc") ? sorted.reverse() : sorted;
}

/** The forecast's rows in the chosen order, one page at a time. */
export function useForecastRows(rows: readonly AllocationRecord[], projects: readonly AllocationRecord[], days: number) {
  // UI state: the order the person picked.
  const [sortId, setSortId] = useState("end_asc");
  const items = useMemo(() => sortItems(toAllocationItems(rows, projects), sortId), [rows, projects, sortId]);
  const pagination = useClientPagination(items, { resetKeys: [sortId, days] });
  return { sortId, setSortId, pagination };
}
