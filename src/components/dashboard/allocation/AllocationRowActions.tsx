import { IconPencil, IconTrash } from "@/components/dashboard/ui/icons";
import { Button } from "@/components/ui/button";
import { ALLOCATION_COPY as COPY } from "@/constants/allocationView";
import type { AllocationItem, AllocationRowHandlers } from "@/types/allocationView";

/** Edit and deallocate; for free time in the talent pool, allocate instead (the system keeps those rows). */
export function AllocationRowActions({ item, busy, onEdit, onDeallocate, onAllocate }: { item: AllocationItem; busy: boolean } & AllocationRowHandlers) {
  if (item.bench) {
    return onAllocate ? (
      <Button type="button" variant="outline" size="xs" disabled={busy || !item.email} onClick={() => onAllocate(item.raw)}>
        {COPY.allocate}
      </Button>
    ) : null;
  }
  // Over and replaced: there is nothing left to change.
  if (!item.editable && item.timeline.tone === "quiet") return null;
  return (
    <>
      {onEdit ? (
        <Button type="button" variant="ghost" size="icon-sm" className="text-wt-text-muted hover:text-[var(--wt-brand)]" aria-label={COPY.edit(item.name)} title={item.editable ? COPY.edit(item.name) : COPY.superseded} disabled={busy || !item.editable} onClick={() => onEdit(item.raw)}>
          <IconPencil />
        </Button>
      ) : null}
      {onDeallocate ? (
        <Button type="button" variant="ghost" size="icon-sm" className="text-wt-text-muted hover:bg-rose-500/10 hover:text-rose-600" aria-label={COPY.deallocate(item.name)} title={item.editable ? COPY.deallocate(item.name) : COPY.superseded} disabled={busy || !item.editable} onClick={() => onDeallocate(item.raw)}>
          <IconTrash />
        </Button>
      ) : null}
    </>
  );
}
