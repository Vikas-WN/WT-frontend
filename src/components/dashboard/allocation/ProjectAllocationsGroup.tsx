"use client";

import { ChevronRight } from "lucide-react";

import { AllocationLine } from "@/components/dashboard/allocation/AllocationLine";
import { LIST_COPY as COPY, TIMELINE_TEXT_CLASS } from "@/constants/allocationView";
import { cn } from "@/lib/utils";
import type { AllocationItem, AllocationRowHandlers } from "@/types/allocationView";
import { bySoonestEnd } from "@/utils/allocationTimeline";

/** A project that opens to show its people. Closed, it already says how many there are and who ends next. */
export function ProjectAllocationsGroup({ id, name, items, open, busy, onToggle, ...handlers }: { id: string; name: string; items: readonly AllocationItem[]; open: boolean; busy: boolean; onToggle: () => void } & AllocationRowHandlers) {
  const next = bySoonestEnd(items.filter((item) => item.timeline.daysLeft !== null && item.timeline.tone !== "quiet"))[0];
  return (
    <li>
      <button type="button" aria-expanded={open} aria-controls={open ? id : undefined} onClick={onToggle} className="flex min-h-[var(--wt-row)] w-full flex-wrap items-center gap-x-3 gap-y-0.5 px-4 py-2 text-left transition-colors hover:bg-wt-surface-2 focus-visible:-outline-offset-2">
        <ChevronRight aria-hidden className={cn("size-4 shrink-0 text-wt-text-muted transition-transform", open && "rotate-90")} />
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-wt-text">{name}</span>
        <span className="flex w-full gap-3 pl-7 text-xs tabular-nums text-wt-text-muted sm:w-auto sm:pl-0">
          {next ? <span className={cn(next.timeline.tone !== "calm" && TIMELINE_TEXT_CLASS[next.timeline.tone])}>{COPY.nextEnd(next.timeline.label)}</span> : null}
          <span className="sm:w-24 sm:text-right">{COPY.people(items.length)}</span>
        </span>
      </button>
      {open ? (
        <ul id={id} className="@container divide-y divide-wt-border border-t border-wt-border pl-4 pr-4 sm:pl-11">
          {items.map((item) => <AllocationLine key={item.id} item={item} lead="person" busy={busy} {...handlers} />)}
        </ul>
      ) : null}
    </li>
  );
}
