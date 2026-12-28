import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { AllocationLine } from "@/components/dashboard/allocation/AllocationLine";
import { CapacityBar } from "@/components/dashboard/allocation/CapacityBar";
import { ALLOCATION_COPY as COPY } from "@/constants/allocationView";
import type { AllocationItem, AllocationRowHandlers } from "@/types/allocationView";

/** One person: how full they are on the left, what they are on beside it. */
export function PersonGroup({ items, used, busy, onOpen, ...actions }: { items: readonly AllocationItem[]; used: number | null; busy: boolean } & AllocationRowHandlers) {
  const [first] = items;
  return (
    <li className="grid gap-x-8 gap-y-1 px-4 py-1 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="space-y-1.5 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <PersonFace name={first.name} who={personKey({ email: first.email })} />
          <button type="button" aria-label={COPY.open(first.name)} title={first.email || undefined} onClick={() => onOpen?.(first.raw)} className="min-w-0 truncate rounded-sm text-left text-sm font-medium text-wt-text hover:text-wt-brand hover:underline">{first.name}</button>
        </div>
        {used === null ? null : <CapacityBar used={used} />}
      </div>
      <ul className="@container min-w-0 divide-y divide-wt-border">
        {items.map((item) => <AllocationLine key={item.id} item={item} lead="project" busy={busy} {...actions} />)}
      </ul>
    </li>
  );
}
