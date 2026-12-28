"use client";

import { PagedFooter } from "@/components/dashboard/allocation/PagedFooter";
import { PeopleAllocationFilters } from "@/components/dashboard/allocation/PeopleAllocationFilters";
import { PersonGroup } from "@/components/dashboard/allocation/PersonGroup";
import { AllocationRowsSkeleton } from "@/components/dashboard/allocation/AllocationRowsSkeleton";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { Button } from "@/components/ui/button";
import { ALLOCATION_HISTORY_COPY, ALLOCATION_VIEW_OPTIONS } from "@/constants/allocationHistory";
import { ALLOCATION_COPY, PERSON_COPY, SUMMARY_FACTS, SUMMARY_LABEL } from "@/constants/allocationView";
import { PEOPLE_ALLOCATIONS_COPY as COPY } from "@/constants/peopleAllocations";
import { usePeopleAllocations } from "@/hooks/allocation/usePeopleAllocations";
import type { AllocationRecord, AllocationRowHandlers } from "@/types/allocationView";
import type { AllocationListView } from "@/utils/allocationList";

/** Everyone with an allocation: how full they are, what they are on, and until when. */
export function PeopleAllocationsPanel({ allocations, projects, loading, failed, busy, onRetry, ...handlers }: {
  allocations: readonly AllocationRecord[];
  projects: readonly AllocationRecord[];
  loading: boolean;
  failed: boolean;
  /** An allocation action is running: the row actions wait. */
  busy: boolean;
  onRetry: () => void;
} & AllocationRowHandlers) {
  const view = usePeopleAllocations(allocations, projects);
  const current = view.scope === "current";
  // Past allocations are a record: there is nothing left to change.
  const actions = current ? handlers : { onOpen: handlers.onOpen };
  const clear = <Button type="button" variant="outline" onClick={view.clear}>{COPY.clear}</Button>;

  return (
    <div className="space-y-4">
      {current && view.total > 0 ? (
        <SummaryStrip
          label={SUMMARY_LABEL}
          items={[
            { id: "all", label: COPY.everyone, value: view.totalPeople, selected: view.fact === null, onSelect: view.clearFact },
            ...SUMMARY_FACTS.map(({ key, label }) => ({ id: key, label, value: view.summary[key], tone: key === "endingSoon" && view.summary[key] ? ("warning" as const) : undefined, selected: view.fact === key, onSelect: () => view.toggleFact(key) })),
          ]}
        />
      ) : null}
      <section aria-label={COPY.title} className="wt-list-workspace">
        <ListToolbar
          search={<SearchInput id="people-allocations-search" value={view.filters.search} onChange={(value) => view.setFilter("search", value)} placeholder={COPY.searchPlaceholder} aria-label={COPY.searchPlaceholder} />}
          count={loading || failed ? undefined : COPY.countPeople(view.pagination.totalItems)}
          actions={
            <>
              {view.isFiltered ? <Button type="button" variant="ghost" size="sm" onClick={view.clear}>{COPY.clear}</Button> : null}
              <SegmentedTabs value={view.scope} onChange={(value) => view.setScope(value as AllocationListView)} options={ALLOCATION_VIEW_OPTIONS} label={ALLOCATION_HISTORY_COPY.viewLabel} />
            </>
          }
        />
        <PeopleAllocationFilters view={view} />
        {failed ? (
          <EmptyState title={ALLOCATION_COPY.loadFailed} description={ALLOCATION_COPY.loadFailedHint} action={<Button type="button" variant="outline" onClick={onRetry}>{ALLOCATION_COPY.retry}</Button>} />
        ) : loading && !allocations.length ? (
          <AllocationRowsSkeleton label={PERSON_COPY.loading} />
        ) : view.pagination.totalItems ? (
          <>
            <ul className="divide-y divide-wt-border">
              {view.pagination.pageItems.map((group) => <PersonGroup key={group.key} items={group.items} used={current ? view.used.get(group.key) ?? 0 : null} busy={busy} {...actions} />)}
            </ul>
            <PagedFooter pagination={view.pagination} />
          </>
        ) : view.total ? (
          <EmptyState title={COPY.empty} description={COPY.emptyHint} action={clear} />
        ) : (
          <EmptyState title={current ? COPY.none : COPY.noHistory} />
        )}
      </section>
    </div>
  );
}
