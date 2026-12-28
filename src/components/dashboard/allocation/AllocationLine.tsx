import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { AllocationRowActions } from "@/components/dashboard/allocation/AllocationRowActions";
import { AllocationTimeline } from "@/components/dashboard/allocation/AllocationTimeline";
import { ALLOCATION_COPY as COPY } from "@/constants/allocationView";
import { cn } from "@/lib/utils";
import type { AllocationItem, AllocationRowHandlers } from "@/types/allocationView";

type Lead = "person" | "project" | "both";

const GRID: Record<Lead, string> = {
  person: "@2xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)_minmax(0,1.2fr)_4.5rem]",
  project: "@2xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)_minmax(0,1.2fr)_4.5rem]",
  both: "@2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.2fr)]",
};

function Person({ item, onOpen }: { item: AllocationItem; onOpen?: AllocationRowHandlers["onOpen"] }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <PersonFace name={item.name} who={personKey({ email: item.email })} />
      <div className="min-w-0">
        {onOpen ? (
          <button type="button" aria-label={COPY.open(item.name)} onClick={() => onOpen(item.raw)} className="block max-w-full truncate rounded-sm text-left text-sm font-medium text-wt-text hover:text-wt-brand hover:underline">{item.name}</button>
        ) : (
          <p className="truncate text-sm font-medium text-wt-text">{item.name}</p>
        )}
        <p className="truncate text-xs text-wt-text-muted">{item.role || COPY.noRole}</p>
      </div>
    </div>
  );
}

/** One allocation as a line. `lead` says what the list around it doesn't: the person, the project, or both. Put it in a `@container`. */
export function AllocationLine({ item, lead, busy = false, highlighted = false, onOpen, ...actions }: { item: AllocationItem; lead: Lead; busy?: boolean; highlighted?: boolean } & AllocationRowHandlers) {
  const details = [item.type, item.billing].filter(Boolean).join(" · ");
  const hasActions = Boolean(actions.onEdit || actions.onDeallocate || actions.onAllocate);
  return (
    <li aria-current={highlighted || undefined} className={cn("grid items-center gap-x-6 gap-y-2 py-2.5", GRID[lead], highlighted && "bg-wt-brand-soft")}>
      {lead === "project" ? null : <Person item={item} onOpen={onOpen} />}
      {lead === "person" ? null : (
        <div className="min-w-0">
          <p className="truncate text-sm text-wt-text" title={item.project}>{item.project}</p>
          <p className="truncate text-xs text-wt-text-muted">{[lead === "project" && !item.bench ? item.role || COPY.noRole : "", item.client].filter(Boolean).join(" · ")}</p>
        </div>
      )}
      <p className="min-w-0 truncate text-sm" title={details}>
        <span className="font-medium tabular-nums text-wt-text">{item.percent === null ? "—" : `${item.percent}%`}</span>
        {details ? <span className="ml-2 text-xs text-wt-text-muted">{details}</span> : null}
      </p>
      <AllocationTimeline start={item.start} end={item.end} timeline={item.timeline} />
      {hasActions ? <div className="flex items-center gap-1 @2xl:justify-end"><AllocationRowActions item={item} busy={busy} {...actions} /></div> : null}
    </li>
  );
}
