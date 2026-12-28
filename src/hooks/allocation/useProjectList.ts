"use client";

import { useMemo, useState } from "react";

import { useClientPagination } from "@/hooks/useClientPagination";
import type { AllocationRecord } from "@/types/allocationView";
import { toProjectCard } from "@/utils/projectCards";
import { countProjectFigures, matchesProjectFigure, sortProjects, type ProjectFigure, type ProjectSort, type ProjectSortKey } from "@/utils/projectList";
import { projectTypeCodeFromRow } from "@/utils/projectTypes";

const ALL_TYPES = "ALL";

/** The project list: figures that filter, search, type and order. The projects come from the page's query. */
export function useProjectList(rows: readonly AllocationRecord[], typeLabels: Record<string, string>) {
  // UI state: what narrows and orders the list.
  const [search, setSearch] = useState("");
  const [type, setType] = useState(ALL_TYPES);
  const [figure, setFigure] = useState<ProjectFigure | null>(null);
  const [sort, setSort] = useState<ProjectSort>({ key: "name", direction: "asc" });

  const cards = useMemo(() => rows.map((row) => toProjectCard(row, typeLabels)), [rows, typeLabels]);
  const shown = useMemo(() => {
    const term = search.trim().toLowerCase();
    const matching = cards.filter(
      (card) =>
        (!figure || matchesProjectFigure(card, figure)) &&
        (type === ALL_TYPES || projectTypeCodeFromRow(card.raw) === type) &&
        (!term || [card.name, card.client, card.code].some((value) => value.toLowerCase().includes(term)))
    );
    return sortProjects(matching, sort);
  }, [cards, figure, type, search, sort]);
  const pagination = useClientPagination(shown, { pageSize: 25, resetKeys: [search, type, figure, sort.key, sort.direction] });

  return {
    total: cards.length,
    figures: useMemo(() => countProjectFigures(cards), [cards]),
    figure,
    toggleFigure: (next: ProjectFigure) => setFigure((prev) => (prev === next ? null : next)),
    showAll: () => setFigure(null),
    search,
    setSearch,
    type,
    setType,
    sort,
    toggleSort: (key: ProjectSortKey) => setSort((prev) => ({ key, direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc" })),
    activeFilters: type === ALL_TYPES ? 0 : 1,
    clear: () => {
      setSearch("");
      setType(ALL_TYPES);
      setFigure(null);
    },
    pagination,
  };
}

export type ProjectListState = ReturnType<typeof useProjectList>;
