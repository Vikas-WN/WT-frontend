"use client";

import { AllocationRowsSkeleton } from "@/components/dashboard/allocation/AllocationRowsSkeleton";
import { PagedFooter } from "@/components/dashboard/allocation/PagedFooter";
import { ProjectAllocationsGroup } from "@/components/dashboard/allocation/ProjectAllocationsGroup";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button } from "@/components/ui/button";
import { ALLOCATION_HISTORY_COPY, ALLOCATION_VIEW_OPTIONS } from "@/constants/allocationHistory";
import { ALLOCATION_COPY, LIST_COPY as COPY, LIST_SORT_CHOICES, PERSON_COPY } from "@/constants/allocationView";
import { useAllocationGroups } from "@/hooks/allocation/useAllocationGroups";
import type { AllocationRecord, AllocationRowHandlers } from "@/types/allocationView";
import { toAllocationItems } from "@/utils/allocationItems";
import type { AllocationListView as ListScope } from "@/utils/allocationList";

export function AllocationListView({ allocations, projects, loading, failed, busy, onRetry, ...handlers }: {
  allocations: readonly AllocationRecord[];
  projects: readonly AllocationRecord[];
  loading: boolean;
  failed: boolean;
  busy: boolean;
  onRetry: () => void;
} & AllocationRowHandlers) {
  const { scope, setScope, search, setSearch, sortId, setSortId, expanded, toggle, pagination } = useAllocationGroups(allocations);
  const body = failed ? (
    <EmptyState title={ALLOCATION_COPY.loadFailed} description={ALLOCATION_COPY.loadFailedHint} action={<Button type="button" variant="outline" onClick={onRetry}>{ALLOCATION_COPY.retry}</Button>} />
  ) : loading && !allocations.length ? (
    <AllocationRowsSkeleton label={PERSON_COPY.loading} />
  ) : pagination.pageItems.length ? (
    <>
      <ul className="divide-y divide-wt-border">
        {pagination.pageItems.map((group) => (
          <ProjectAllocationsGroup key={group.projectKey} id={`allocation-group-${group.projectKey}`} name={group.projectName} items={toAllocationItems(group.rows, projects)} open={expanded.has(group.projectKey)} busy={busy} onToggle={() => toggle(group.projectKey)} {...handlers} />
        ))}
      </ul>
      <PagedFooter pagination={pagination} />
    </>
  ) : search.trim() ? (
    <EmptyState title={COPY.noMatch} description={COPY.noMatchHint} action={<Button type="button" variant="outline" onClick={() => setSearch("")}>{COPY.clearSearch}</Button>} />
  ) : (
    <EmptyState title={scope === "history" ? COPY.noHistory : COPY.empty} description={scope === "history" ? undefined : COPY.emptyHint} />
  );

  return (
    <section aria-label={COPY.title} className="wt-list-workspace">
      <ListToolbar
        search={<SearchInput id="allocation-list-search" value={search} onChange={setSearch} placeholder={COPY.search} aria-label={COPY.searchLabel} />}
        filters={<ToolbarFilterSelect id="allocation-list-sort" className="w-full min-w-0 sm:w-56" label={ALLOCATION_COPY.sort} value={sortId} options={LIST_SORT_CHOICES} onChange={(value) => value && setSortId(value)} />}
        count={loading || failed ? undefined : COPY.count(pagination.totalItems)}
        actions={<SegmentedTabs value={scope} onChange={(value) => setScope(value as ListScope)} options={ALLOCATION_VIEW_OPTIONS} label={ALLOCATION_HISTORY_COPY.viewLabel} />}
      />
      {body}
    </section>
  );
}
