"use client";

import { AllocationRowsSkeleton } from "@/components/dashboard/allocation/AllocationRowsSkeleton";
import { PagedFooter } from "@/components/dashboard/allocation/PagedFooter";
import { ProjectAllocationsCard } from "@/components/dashboard/allocation/ProjectAllocationsCard";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { SelectField } from "@/components/dashboard/ui/forms";
import { Button } from "@/components/ui/button";
import { ALLOCATION_HISTORY_COPY, ALLOCATION_VIEW_OPTIONS } from "@/constants/allocationHistory";
import { ALLOCATION_COPY, LIST_COPY as COPY, LIST_SORT_CHOICES, PERSON_COPY } from "@/constants/allocationView";
import type { AllocationRecord, AllocationRowHandlers } from "@/types/allocationView";
import type { ClientPagination } from "@/types/clientPagination";
import { toAllocationItems } from "@/utils/allocationItems";
import type { AllocationListView as ListScope, AllocationProjectGroup } from "@/utils/allocationList";

export function AllocationListView({ pagination, projects, hasAny, loading, failed, busy, scope, onScope, search, onSearch, sortId, onSort, expanded, onToggle, onRetry, ...handlers }: {
  pagination: ClientPagination<AllocationProjectGroup>;
  projects: readonly AllocationRecord[];
  hasAny: boolean;
  loading: boolean;
  failed: boolean;
  busy: boolean;
  scope: ListScope;
  onScope: (scope: ListScope) => void;
  search: string;
  onSearch: (value: string) => void;
  sortId: string;
  onSort: (sortId: string) => void;
  expanded: ReadonlySet<string>;
  onToggle: (projectKey: string) => void;
  onRetry: () => void;
} & AllocationRowHandlers) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-wt-text">{COPY.title}</h3>
          <p className="text-sm text-wt-text-muted" aria-live="polite">
            {scope === "history" ? ALLOCATION_HISTORY_COPY.historyHint : null}
            {COPY.count(pagination.totalItems)}
          </p>
        </div>
        <SegmentedTabs value={scope} onChange={(value) => onScope(value as ListScope)} options={ALLOCATION_VIEW_OPTIONS} label={ALLOCATION_HISTORY_COPY.viewLabel} />
      </div>
      <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_230px]">
        <SearchInput id="allocation-list-search" value={search} onChange={onSearch} placeholder={COPY.search} aria-label={COPY.searchLabel} />
        <SelectField label={ALLOCATION_COPY.sort} value={sortId} options={LIST_SORT_CHOICES} onChange={(value) => value && onSort(value)} clearSelectionOnEmptyInput={false} />
      </div>
      {failed ? (
        <EmptyState title={ALLOCATION_COPY.loadFailed} description={ALLOCATION_COPY.loadFailedHint} action={<Button type="button" variant="outline" onClick={onRetry}>{ALLOCATION_COPY.retry}</Button>} />
      ) : loading && !hasAny ? (
        <AllocationRowsSkeleton label={PERSON_COPY.loading} />
      ) : pagination.pageItems.length ? (
        <>
          <div className="space-y-3">
            {pagination.pageItems.map((group) => (
              <ProjectAllocationsCard key={group.projectKey} id={`allocation-accordion-${group.projectKey}`} name={group.projectName} items={toAllocationItems(group.rows, projects)} open={expanded.has(group.projectKey)} busy={busy} onToggle={() => onToggle(group.projectKey)} {...handlers} />
            ))}
          </div>
          <PagedFooter pagination={pagination} />
        </>
      ) : (
        <EmptyState title={hasAny ? COPY.noMatch : COPY.empty} description={hasAny ? COPY.noMatchHint : COPY.emptyHint} />
      )}
    </section>
  );
}
