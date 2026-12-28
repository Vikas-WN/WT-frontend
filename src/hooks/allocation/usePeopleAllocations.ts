"use client";

import { useMemo, useState } from "react";

import { useClientPagination } from "@/hooks/useClientPagination";
import { toAllocationItem } from "@/utils/allocationItems";
import { isListedAllocationRowInEffect, withTalentPoolLabel, type AllocationListView } from "@/utils/allocationList";
import { capacityByPerson, groupByPerson } from "@/utils/peopleCapacity";
import { matchesSummary, summarizeAllocations, type SummaryKey } from "@/utils/allocationTimeline";
import {
  ALL_FILTER,
  EMPTY_PEOPLE_ALLOCATION_FILTERS,
  buildPeopleAllocationRows,
  clientFilterOptions,
  filterPeopleAllocations,
  projectFilterOptions,
  sortByEndDate,
  type PeopleAllocationFilters,
} from "@/utils/peopleAllocations";

type Row = Record<string, unknown>;

/** The People allocations list: every person with their allocations, narrowed by the filters. The data itself comes from the page's queries. */
export function usePeopleAllocations(allocations: readonly Row[], projects: readonly Row[]) {
  // UI state: current or history, the filters, and the fact chosen above the list; the records stay in the parent.
  const [scope, setScopeValue] = useState<AllocationListView>("current");
  const [filters, setFilters] = useState<PeopleAllocationFilters>(EMPTY_PEOPLE_ALLOCATION_FILTERS);
  const [fact, setFact] = useState<SummaryKey | null>(null);

  const listed = useMemo(() => allocations.filter((row) => isListedAllocationRowInEffect(row, scope)).map(withTalentPoolLabel), [allocations, scope]);
  const rows = useMemo(() => buildPeopleAllocationRows(listed, projects), [listed, projects]);
  // The list shows simplified rows; the actions work on the original record, with all of its fields.
  const itemByRow = useMemo(() => new Map(rows.map((row, index) => [row, toAllocationItem(listed[index], row)])), [rows, listed]);
  const summary = useMemo(() => summarizeAllocations([...itemByRow.values()]), [itemByRow]);
  const items = useMemo(
    () => sortByEndDate(filterPeopleAllocations(rows, filters)).flatMap((row) => itemByRow.get(row) ?? []).filter((item) => !fact || matchesSummary(item, fact)),
    [rows, filters, itemByRow, fact]
  );
  const used = useMemo(() => capacityByPerson([...itemByRow.values()]), [itemByRow]);
  // One entry per person, in the order of whoever has an allocation ending first.
  const people = useMemo(() => groupByPerson(items), [items]);
  const pagination = useClientPagination(people, { pageSize: 25, resetKeys: [JSON.stringify(filters), scope, fact] });

  return {
    scope,
    setScope: (next: AllocationListView) => {
      setScopeValue(next);
      setFact(null);
    },
    filters,
    setFilter: <K extends keyof PeopleAllocationFilters>(key: K, value: PeopleAllocationFilters[K]) => setFilters((prev) => ({ ...prev, [key]: value })),
    clear: () => {
      setFilters(EMPTY_PEOPLE_ALLOCATION_FILTERS);
      setFact(null);
    },
    clearFact: () => setFact(null),
    activeFilters: [filters.endFrom, filters.endTo].filter(Boolean).length + [filters.status, filters.type, filters.project, filters.client].filter((value) => value !== ALL_FILTER).length,
    isFiltered: fact !== null || JSON.stringify(filters) !== JSON.stringify(EMPTY_PEOPLE_ALLOCATION_FILTERS),
    summary,
    fact,
    toggleFact: (key: SummaryKey) => setFact((prev) => (prev === key ? null : key)),
    total: rows.length,
    totalPeople: used.size,
    /** Share of each person's time on projects today; filters don't change it. */
    used,
    pagination,
    projectOptions: useMemo(() => projectFilterOptions(rows), [rows]),
    clientOptions: useMemo(() => clientFilterOptions(rows), [rows]),
  };
}

export type PeopleAllocationsState = ReturnType<typeof usePeopleAllocations>;
