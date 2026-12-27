"use client";

import { ProjectTypeFilterSelect } from "@/components/allocation/ProjectTypeFilterSelect";
import { PagedFooter } from "@/components/dashboard/allocation/PagedFooter";
import { ProjectCollection } from "@/components/dashboard/allocation/ProjectCollection";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { SelectField } from "@/components/dashboard/ui/forms";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ALLOCATION_COPY, PROJECTS_COPY as COPY, PROJECT_SORT_CHOICES } from "@/constants/allocationView";
import type { AllocationRecord } from "@/types/allocationView";
import type { ClientPagination } from "@/types/clientPagination";

export type ProjectFilters = { search: string; project_type: string };

export function ProjectsView({ pagination, total, filters, onFilters, sortId, onSort, typeLabels, typesEnabled, loading, refreshing, onRefresh, onSelect }: {
  pagination: ClientPagination<AllocationRecord>;
  /** Projects before filtering. */
  total: number;
  filters: ProjectFilters;
  onFilters: (filters: ProjectFilters) => void;
  sortId: string;
  onSort: (sortId: string) => void;
  typeLabels: Record<string, string>;
  typesEnabled: boolean;
  loading: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onSelect: (row: AllocationRecord) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_190px_170px_auto]">
        <SearchInput id="project-search" className="sm:col-span-2 lg:col-span-1" value={filters.search} onChange={(search) => onFilters({ ...filters, search })} placeholder={COPY.search} aria-label={COPY.search} />
        <ProjectTypeFilterSelect enabled={typesEnabled} value={filters.project_type} onChange={(project_type) => onFilters({ ...filters, project_type })} />
        <SelectField label={ALLOCATION_COPY.sort} value={sortId} options={PROJECT_SORT_CHOICES} onChange={(value) => value && onSort(value)} clearSelectionOnEmptyInput={false} />
        <RefreshIconButton onClick={onRefresh} loading={refreshing} label={COPY.refresh} />
      </div>
      {loading ? (
        <div role="status" aria-label={COPY.loading} className="wt-project-collection">
          {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-52 rounded-[14px]" />)}
        </div>
      ) : pagination.totalItems ? (
        <>
          <p className="text-sm text-wt-text-muted" aria-live="polite">
            <span className="font-medium text-wt-text">{COPY.count(pagination.totalItems)}</span> · {COPY.hint}
          </p>
          <ProjectCollection rows={pagination.pageItems} typeLabels={typeLabels} onSelect={onSelect} />
          <PagedFooter pagination={pagination} loading={refreshing} />
        </>
      ) : total ? (
        <EmptyState title={COPY.noMatch} description={COPY.noMatchHint} action={<Button type="button" variant="outline" onClick={() => onFilters({ search: "", project_type: "ALL" })}>{COPY.clear}</Button>} />
      ) : (
        <EmptyState title={COPY.empty} description={COPY.emptyHint} />
      )}
    </div>
  );
}
