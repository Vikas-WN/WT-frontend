"use client";

import { useState, type ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";

import { AllocationRowsSkeleton } from "@/components/dashboard/allocation/AllocationRowsSkeleton";
import { DeallocateConfirm } from "@/components/dashboard/allocation/DeallocateConfirm";
import { PersonAllocationItem } from "@/components/dashboard/allocation/PersonAllocationItem";
import { PersonAvatar } from "@/components/dashboard/allocation/PersonAvatar";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { Button } from "@/components/ui/button";
import { ALLOCATION_COPY, PERSON_COPY as COPY } from "@/constants/allocationView";
import type { AllocationItem, AllocationRecord, EmployeeAllocationsView } from "@/types/allocationView";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2.5 text-sm font-semibold text-wt-text">{title}</h3>
      <ul className="space-y-3">{children}</ul>
    </section>
  );
}

/** Everything one person is, was and will be on, beside the list it was opened from. */
export function EmployeeAllocationsPanel({ person, view, loading, failed, busy, onClose, onDeallocate }: {
  person: { name: string; email: string } | null;
  view: EmployeeAllocationsView | null;
  loading: boolean;
  failed: boolean;
  busy: boolean;
  onClose: () => void;
  onDeallocate: (row: AllocationRecord) => void;
}) {
  // UI state: the allocation waiting for "Deallocate?" to be confirmed.
  const [confirming, setConfirming] = useState<AllocationItem | null>(null);
  const past = view?.items.filter((item) => item.timeline.tone === "quiet") ?? [];
  const current = view?.items.filter((item) => item.timeline.tone !== "quiet") ?? [];
  const name = view?.name || person?.name || "";
  const total = Math.min(100, Math.max(0, view?.totalPercent ?? 0));
  const card = (item: AllocationItem) => <PersonAllocationItem key={item.id} item={item} highlighted={item.id === view?.highlightedId} busy={busy} onDeallocate={() => setConfirming(item)} />;
  return (
    <Dialog.Root open={person !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="wt-modal-overlay fixed inset-0 z-[150] bg-slate-950/40" />
        <Dialog.Popup className="wt-alloc-panel fixed inset-y-0 right-0 z-[151] flex w-full max-w-md flex-col border-l border-wt-border bg-wt-surface-1 text-wt-text outline-none">
          <header className="flex items-center gap-3 border-b border-wt-border px-5 py-4">
            <PersonAvatar name={name} email={view?.email || person?.email || ""} className="size-11 text-sm" />
            <div className="min-w-0 flex-1">
              <Dialog.Title className="truncate text-lg font-semibold">{name}</Dialog.Title>
              <Dialog.Description className="truncate text-xs text-wt-text-muted">{view?.email || person?.email}</Dialog.Description>
            </div>
            <Dialog.Close render={<Button type="button" variant="ghost" size="icon" aria-label={COPY.close} />}><X className="size-4" aria-hidden /></Dialog.Close>
          </header>
          <div className="flex-1 space-y-7 overflow-y-auto px-5 py-5">
            {failed && !loading ? (
              <EmptyState variant="inline" title={ALLOCATION_COPY.loadFailed} description={ALLOCATION_COPY.loadFailedHint} />
            ) : !view ? (
              <AllocationRowsSkeleton rows={3} label={COPY.loading} />
            ) : (
              <>
                <div>
                  <p className="flex items-baseline justify-between gap-3">
                    <span><span className="text-3xl font-semibold tabular-nums tracking-tight">{view.totalPercent}%</span> <span className="text-sm text-wt-text-muted">{COPY.onProjects}</span></span>
                    <span className="text-sm text-wt-text-muted">{COPY.free(100 - total)}</span>
                  </p>
                  <div aria-hidden className="mt-3 h-2 overflow-hidden rounded-full bg-wt-surface-3"><span className="wt-alloc-fill block h-full rounded-full bg-[var(--wt-brand)]" style={{ width: `${total}%` }} /></div>
                </div>
                {current.length ? <Group title={COPY.current}>{current.map(card)}</Group> : null}
                {past.length ? <Group title={COPY.past}>{past.map(card)}</Group> : null}
                {view.items.length ? null : <EmptyState variant="inline" title={COPY.nothing} />}
              </>
            )}
          </div>
          <DeallocateConfirm item={confirming} busy={busy} onCancel={() => setConfirming(null)} onConfirm={onDeallocate} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
