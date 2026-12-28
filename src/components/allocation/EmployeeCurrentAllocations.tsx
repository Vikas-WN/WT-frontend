import { AllocationLine } from "@/components/dashboard/allocation/AllocationLine";
import { CapacityBar } from "@/components/dashboard/allocation/CapacityBar";
import { DeallocateConfirm } from "@/components/dashboard/allocation/DeallocateConfirm";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ALLOCATE_FORM_COPY as COPY } from "@/constants/allocateForm";
import type { EmployeeProjectsState } from "@/hooks/allocation/useEmployeeProjects";
import { capacityByPerson } from "@/utils/peopleCapacity";

/** What the chosen person is on, so freeing time or choosing a smaller share is an informed choice. */
export function EmployeeCurrentAllocations({ person }: { person: EmployeeProjectsState }) {
  const { query, items, busy, confirming, setConfirming, deallocate } = person;
  if (query.isLoading) return <div role="status" aria-label={COPY.currentLoading} className="space-y-2"><Skeleton className="h-4 w-40" /><Skeleton className="h-10 w-full" /></div>;
  if (query.isError) return <EmptyState variant="inline" title={COPY.currentFailed} action={<Button type="button" variant="outline" size="sm" onClick={() => void query.refetch()}>{COPY.retry}</Button>} />;
  if (!query.data) return null;
  if (!items.length) return <EmptyState variant="inline" title={COPY.currentNone} />;
  // Everything here belongs to one person, whatever name each row carries.
  const used = [...capacityByPerson(items).values()].reduce((sum, value) => sum + value, 0);
  return (
    <section aria-label={COPY.current} className="space-y-2 border-t border-wt-border pt-3">
      <h4 className="text-sm font-medium text-wt-text">{COPY.current}</h4>
      <CapacityBar used={used} />
      <ul className="@container divide-y divide-wt-border border-y border-wt-border">
        {items.map((item) => <AllocationLine key={item.id} item={item} lead="project" busy={busy} onDeallocate={item.editable && item.timeline.tone !== "quiet" ? () => setConfirming(item) : undefined} />)}
      </ul>
      <p className="text-xs text-wt-text-muted">{COPY.currentHint}</p>
      <DeallocateConfirm item={confirming} busy={busy} onCancel={() => setConfirming(null)} onConfirm={(row) => void deallocate(row)} />
    </section>
  );
}
