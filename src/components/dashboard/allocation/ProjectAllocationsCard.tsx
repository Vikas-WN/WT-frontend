"use client";

import { ChevronDown } from "lucide-react";

import { AllocationRow } from "@/components/dashboard/allocation/AllocationRow";
import { PersonAvatar } from "@/components/dashboard/allocation/PersonAvatar";
import { LIST_COPY as COPY, TIMELINE_TEXT_CLASS } from "@/constants/allocationView";
import type { AllocationItem, AllocationRowHandlers } from "@/types/allocationView";
import { bySoonestEnd } from "@/utils/allocationTimeline";
import { cn } from "@/lib/utils";

const FACES = 4;

/** A project that opens to show its people. Closed, it already says how many there are and who ends next. */
export function ProjectAllocationsCard({ id, name, items, open, busy, onToggle, ...handlers }: { id: string; name: string; items: AllocationItem[]; open: boolean; busy: boolean; onToggle: () => void } & AllocationRowHandlers) {
  const next = bySoonestEnd(items.filter((item) => item.timeline.daysLeft !== null && item.timeline.tone !== "quiet"))[0];
  return (
    <section id={id} className="overflow-hidden rounded-2xl border border-wt-border bg-wt-surface-1">
      <button type="button" aria-expanded={open} aria-controls={`${id}-people`} onClick={onToggle} className="flex w-full items-center gap-4 px-4 py-4 text-left transition-colors hover:bg-wt-surface-2/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--wt-brand)]">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold text-wt-text">{name}</span>
          <span className="mt-0.5 block truncate text-xs text-wt-text-muted">
            {COPY.people(items.length)}
            {next ? <> · <span className={cn(next.timeline.tone !== "calm" && TIMELINE_TEXT_CLASS[next.timeline.tone])}>{COPY.nextEnd(next.timeline.label)}</span></> : null}
          </span>
        </span>
        <span aria-hidden className="hidden -space-x-1.5 sm:flex">
          {items.slice(0, FACES).map((item) => <PersonAvatar key={item.id} name={item.name} email={item.email} className="size-7 text-[10px] ring-2 ring-wt-surface-1" />)}
          {items.length > FACES ? <span className="grid size-7 place-items-center rounded-full bg-wt-surface-3 text-[10px] font-semibold text-wt-text-muted ring-2 ring-wt-surface-1">+{items.length - FACES}</span> : null}
        </span>
        <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-wt-text-muted transition-transform duration-300", open && "rotate-180")} />
      </button>
      <div id={`${id}-people`} className="wt-alloc-fold" data-open={open}>
        <div className="wt-alloc-list">
          <ul>{open ? items.map((item, index) => <AllocationRow key={item.id} item={item} index={index} busy={busy} {...handlers} />) : null}</ul>
        </div>
      </div>
    </section>
  );
}
