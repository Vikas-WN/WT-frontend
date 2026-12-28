"use client";

import type { ReactNode } from "react";

import { AllocationLine } from "@/components/dashboard/allocation/AllocationLine";
import { AllocationRowsSkeleton } from "@/components/dashboard/allocation/AllocationRowsSkeleton";
import { CapacityBar } from "@/components/dashboard/allocation/CapacityBar";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { Button } from "@/components/ui/button";
import { ALLOCATION_COPY, PERSON_COPY as COPY } from "@/constants/allocationView";
import type { AllocationItem, AllocationRecord, EmployeeAllocationsView } from "@/types/allocationView";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <h3 className="mb-1 text-base font-semibold text-wt-text">{title}</h3>
      <ul className="@container divide-y divide-wt-border border-y border-wt-border">{children}</ul>
    </section>
  );
}

/** Everything one person is, was and will be on, beside the list it was opened from. */
export function EmployeeAllocationsPanel({ open, person, view, failed, busy, onRetry, onClose, onDeallocate }: {
  open: boolean;
  person: { name: string; email: string } | null;
  view: EmployeeAllocationsView | null;
  failed: boolean;
  busy: boolean;
  onRetry: () => void;
  onClose: () => void;
  onDeallocate: (row: AllocationRecord) => void;
}) {
  const past = view?.items.filter((item) => item.timeline.tone === "quiet") ?? [];
  const current = view?.items.filter((item) => item.timeline.tone !== "quiet") ?? [];
  const line = (item: AllocationItem) => <AllocationLine key={item.id} item={item} lead="project" highlighted={item.id === view?.highlightedId} busy={busy} onDeallocate={item.editable && item.timeline.tone !== "quiet" ? onDeallocate : undefined} />;
  return (
    <SidePanel open={open} onClose={onClose} width="xl" title={view?.name || person?.name || ""} description={view?.email || person?.email || undefined}>
      {failed ? (
        <EmptyState variant="inline" title={ALLOCATION_COPY.loadFailed} action={<Button type="button" variant="outline" size="sm" onClick={onRetry}>{ALLOCATION_COPY.retry}</Button>} />
      ) : !view ? (
        <AllocationRowsSkeleton rows={3} label={COPY.loading} />
      ) : (
        <div className="space-y-6">
          <CapacityBar used={view.totalPercent} />
          {current.length ? <Group title={COPY.current}>{current.map(line)}</Group> : null}
          {past.length ? <Group title={COPY.past}>{past.map(line)}</Group> : null}
          {view.items.length ? null : <EmptyState variant="inline" title={COPY.nothing} />}
        </div>
      )}
    </SidePanel>
  );
}
