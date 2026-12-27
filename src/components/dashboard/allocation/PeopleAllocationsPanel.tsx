"use client";

import { useState } from "react";

import { AllocationRow } from "@/components/dashboard/allocation/AllocationRow";
import { AllocationRowsSkeleton } from "@/components/dashboard/allocation/AllocationRowsSkeleton";
import { AllocationSummary } from "@/components/dashboard/allocation/AllocationSummary";
import { DeallocateConfirm } from "@/components/dashboard/allocation/DeallocateConfirm";
import { PagedFooter } from "@/components/dashboard/allocation/PagedFooter";
import { PeopleAllocationFilters } from "@/components/dashboard/allocation/PeopleAllocationFilters";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { Button } from "@/components/ui/button";
import { ALLOCATION_HISTORY_COPY, ALLOCATION_VIEW_OPTIONS } from "@/constants/allocationHistory";
import { ALLOCATION_COPY, PERSON_COPY } from "@/constants/allocationView";
import { PEOPLE_ALLOCATIONS_COPY as COPY } from "@/constants/peopleAllocations";
import { usePeopleAllocations } from "@/hooks/allocation/usePeopleAllocations";
import type { AllocationItem, AllocationRecord } from "@/types/allocationView";
import type { AllocationListView } from "@/utils/allocationList";

/** Every employee allocation in one list, soonest end first. */
export function PeopleAllocationsPanel({ allocations, projects, loading, failed, busy, onRetry, onOpen, onEdit, onDeallocate, onAllocate }: {
  allocations: readonly AllocationRecord[];
  projects: readonly AllocationRecord[];
  loading: boolean;
  failed: boolean;
  /** An allocation action is running: the row actions wait. */
  busy: boolean;
  onRetry: () => void;
  onOpen: (row: AllocationRecord) => void;
  onEdit: (row: AllocationRecord) => void;
  onDeallocate: (row: AllocationRecord) => void;
  /** For free time in the talent pool: allocate the person to a project. */
  onAllocate: (row: AllocationRecord) => void;
}) {
  const view = usePeopleAllocations(allocations, projects);
  // UI state: the allocation waiting for "Deallocate?" to be confirmed.
  const [confirming, setConfirming] = useState<AllocationItem | null>(null);
  const current = view.scope === "current";
  const actions = current ? { onEdit, onAllocate } : {};
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-wt-text">{COPY.title}</h3>
          <p className="text-sm text-wt-text-muted">{current ? COPY.description : `${ALLOCATION_HISTORY_COPY.historyHint}${COPY.description}`}</p>
        </div>
        <SegmentedTabs value={view.scope} onChange={(value) => view.setScope(value as AllocationListView)} options={ALLOCATION_VIEW_OPTIONS} label={ALLOCATION_HISTORY_COPY.viewLabel} />
      </div>

      {current && view.total > 0 ? <AllocationSummary summary={view.summary} selected={view.fact} onSelect={view.toggleFact} /> : null}
      <PeopleAllocationFilters view={view} />

      <div className="flex min-h-8 items-center justify-between gap-3 text-sm text-wt-text-muted">
        <span aria-live="polite">{COPY.count(view.pagination.totalItems, view.total)}</span>
        {view.isFiltered ? <Button type="button" variant="ghost" size="sm" onClick={view.clear}>{COPY.clear}</Button> : null}
      </div>

      {failed ? (
        <EmptyState title={ALLOCATION_COPY.loadFailed} description={ALLOCATION_COPY.loadFailedHint} action={<Button type="button" variant="outline" onClick={onRetry}>{ALLOCATION_COPY.retry}</Button>} />
      ) : loading && view.total === 0 ? (
        <AllocationRowsSkeleton label={PERSON_COPY.loading} />
      ) : view.pagination.totalItems ? (
        <>
          <div className="wt-alloc-list">
            <ul>
              {view.pagination.pageItems.map((item, index) => (
                <AllocationRow key={item.id} item={item} index={index} busy={busy} showProject onOpen={onOpen} {...actions} onDeallocate={current ? () => setConfirming(item) : undefined} />
              ))}
            </ul>
          </div>
          <PagedFooter pagination={view.pagination} />
        </>
      ) : (
        <EmptyState title={view.total ? COPY.empty : COPY.none} description={view.total ? COPY.emptyHint : undefined} />
      )}
      <DeallocateConfirm item={confirming} busy={busy} onCancel={() => setConfirming(null)} onConfirm={onDeallocate} />
    </div>
  );
}
