"use client";

import { useState } from "react";

import { PagedFooter } from "@/components/dashboard/allocation/PagedFooter";
import { ProjectCollection } from "@/components/dashboard/allocation/ProjectCollection";
import { ProjectsTable } from "@/components/dashboard/allocation/ProjectsTable";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button } from "@/components/ui/button";
import { ALLOCATION_COPY, PROJECTS_COPY as COPY, PROJECT_VIEWS, type ProjectView } from "@/constants/allocationView";
import { useProjectList } from "@/hooks/allocation/useProjectList";
import type { AllocationRecord } from "@/types/allocationView";
import { toProjectCard } from "@/utils/projectCards";

const FIGURES = ["active", "endingSoon", "upcoming", "inactive"] as const;

export function ProjectsView({ rows, typeLabels, typeOptions, loading, refreshing, failed, onRefresh, onOpen }: {
  rows: readonly AllocationRecord[];
  typeLabels: Record<string, string>;
  typeOptions: { value: string; label: string }[];
  loading: boolean;
  refreshing: boolean;
  failed: boolean;
  onRefresh: () => void;
  onOpen: (projectCode: string) => void;
}) {
  const list = useProjectList(rows, typeLabels);
  // UI state: the same projects as rows or as cards.
  const [view, setView] = useState<ProjectView>("list");
  const { pagination, figures } = list;

  const body = loading ? (
    <div role="status" aria-label={COPY.loading}><TableRowsSkeleton rows={8} columns={5} /></div>
  ) : failed ? (
    <EmptyState title={COPY.loadFailed} description={ALLOCATION_COPY.loadFailedHint} action={<Button type="button" variant="outline" onClick={onRefresh}>{ALLOCATION_COPY.retry}</Button>} />
  ) : !list.total ? (
    <EmptyState title={COPY.empty} description={COPY.emptyHint} />
  ) : !pagination.totalItems ? (
    <EmptyState title={COPY.noMatch} description={COPY.noMatchHint} action={<Button type="button" variant="outline" onClick={list.clear}>{COPY.clear}</Button>} />
  ) : (
    <>
      {view === "list" ? (
        <ProjectsTable cards={pagination.pageItems} sort={list.sort} onSort={list.toggleSort} onOpen={onOpen} />
      ) : (
        <div className="p-3"><ProjectCollection rows={pagination.pageItems.map((card) => card.raw)} typeLabels={typeLabels} onSelect={(row) => onOpen(toProjectCard(row, typeLabels).code)} /></div>
      )}
      <PagedFooter pagination={pagination} loading={refreshing} />
    </>
  );

  return (
    <div className="space-y-4">
      {loading || list.total ? (
        <SummaryStrip
          label={COPY.figures}
          loading={loading}
          items={[
            { id: "all", label: COPY.all, value: list.total, selected: list.figure === null, onSelect: list.showAll },
            ...FIGURES.filter((figure) => figure !== "upcoming" || figures.upcoming > 0).map((figure) => ({
              id: figure,
              label: COPY[figure],
              value: figures[figure],
              tone: figure === "endingSoon" && figures.endingSoon ? ("warning" as const) : undefined,
              selected: list.figure === figure,
              onSelect: () => list.toggleFigure(figure),
            })),
          ]}
        />
      ) : null}
      <section aria-label={COPY.list} className="wt-list-workspace">
        <ListToolbar
          search={<SearchInput id="project-search" value={list.search} onChange={list.setSearch} placeholder={COPY.search} aria-label={COPY.search} />}
          filters={<ToolbarFilterSelect id="project-type" aria-label={COPY.type} value={list.type} options={typeOptions} onChange={(value) => list.setType(value || "ALL")} />}
          activeFilters={list.activeFilters}
          count={loading || failed ? undefined : COPY.count(pagination.totalItems)}
          actions={
            <>
              <SegmentedTabs value={view} onChange={(value) => setView(value as ProjectView)} options={PROJECT_VIEWS} label={COPY.viewLabel} />
              <RefreshIconButton onClick={onRefresh} loading={refreshing} label={COPY.refresh} />
            </>
          }
        />
        {body}
      </section>
    </div>
  );
}
