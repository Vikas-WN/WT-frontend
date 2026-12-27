import type { CSSProperties } from "react";

import { AllocationRowActions } from "@/components/dashboard/allocation/AllocationRowActions";
import { AllocationTimeline } from "@/components/dashboard/allocation/AllocationTimeline";
import { PersonAvatar } from "@/components/dashboard/allocation/PersonAvatar";
import { ShareRing } from "@/components/dashboard/allocation/ShareRing";
import { ALLOCATION_COPY as COPY } from "@/constants/allocationView";
import type { AllocationItem, AllocationRowHandlers } from "@/types/allocationView";

/** One person on one project. The whole row opens the person; the buttons sit above that layer. */
export function AllocationRow({ item, index, busy = false, showProject = false, onOpen, ...actions }: { item: AllocationItem; index: number; busy?: boolean; showProject?: boolean } & AllocationRowHandlers) {
  const details = [item.type, item.billing].filter(Boolean).join(" · ");
  const hasActions = Boolean(actions.onEdit || actions.onDeallocate || actions.onAllocate);
  return (
    <li className="wt-alloc-row" data-actions={hasActions} data-project={showProject} data-over={item.timeline.tone === "quiet"} style={{ "--i": Math.min(index, 10) } as CSSProperties}>
      <div className="flex min-w-0 items-center gap-3">
        <PersonAvatar name={item.name} email={item.email} />
        <div className="min-w-0">
          {onOpen ? (
            <button type="button" className="wt-alloc-open-person" title={COPY.open(item.name)} onClick={() => onOpen(item.raw)}>
              {item.name}
            </button>
          ) : (
            <p className="truncate text-sm font-semibold text-wt-text">{item.name}</p>
          )}
          <p className="truncate text-xs text-wt-text-muted">{item.role || COPY.noRole}</p>
        </div>
      </div>
      {showProject ? (
        <div className="min-w-0">
          <p className="truncate text-sm text-wt-text">{item.project}</p>
          {item.client ? <p className="truncate text-xs text-wt-text-muted">{item.client}</p> : null}
        </div>
      ) : null}
      <div className="flex min-w-0 items-center gap-3">
        <ShareRing percent={item.percent} className="shrink-0" />
        <span className="truncate text-xs text-wt-text-muted" title={details}>{details}</span>
      </div>
      <AllocationTimeline start={item.start} end={item.end} timeline={item.timeline} />
      {hasActions ? (
        <div className="wt-alloc-actions">
          <AllocationRowActions item={item} busy={busy} {...actions} />
        </div>
      ) : null}
    </li>
  );
}
