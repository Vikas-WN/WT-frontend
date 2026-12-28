"use client";

import { useMemo, useState } from "react";

import { useClientPagination } from "@/hooks/useClientPagination";
import type { AllocationRecord } from "@/types/allocationView";
import { ALLOCATION_LIST_DEFAULT_SORT_ID, filterAllocationListBySearch, groupAllocationsByProject, isListedAllocationRowInEffect, sortAllocationListForDisplay, withTalentPoolLabel, type AllocationListView } from "@/utils/allocationList";

/** Every allocation, grouped by project: client projects plus the free time in the talent pool. */
export function useAllocationGroups(rows: readonly AllocationRecord[]) {
  // UI state: current or history, the search text, the order inside a project, and which projects are open.
  const [scope, setScope] = useState<AllocationListView>("current");
  const [search, setSearch] = useState("");
  const [sortId, setSortId] = useState<string>(ALLOCATION_LIST_DEFAULT_SORT_ID);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());

  const groups = useMemo(() => {
    const listed = rows.filter((row) => isListedAllocationRowInEffect(row, scope)).map(withTalentPoolLabel);
    return groupAllocationsByProject(sortAllocationListForDisplay(filterAllocationListBySearch(listed, search), sortId));
  }, [rows, scope, search, sortId]);
  const pagination = useClientPagination(groups, { pageSize: 25, resetKeys: [search, sortId, scope] });

  return {
    scope,
    setScope,
    search,
    setSearch,
    sortId,
    setSortId,
    expanded,
    toggle: (key: string) =>
      setExpanded((prev) => {
        const next = new Set(prev);
        if (!next.delete(key)) next.add(key);
        return next;
      }),
    pagination,
  };
}
