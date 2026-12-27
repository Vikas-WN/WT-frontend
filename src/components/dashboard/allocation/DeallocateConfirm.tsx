"use client";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PEOPLE_ALLOCATIONS_COPY as COPY } from "@/constants/peopleAllocations";
import type { AllocationItem, AllocationRecord } from "@/types/allocationView";

/** Ending someone's allocation is asked once more, naming the person and the project. */
export function DeallocateConfirm({ item, busy, onCancel, onConfirm }: { item: AllocationItem | null; busy: boolean; onCancel: () => void; onConfirm: (row: AllocationRecord) => void }) {
  return (
    <ConfirmDialog
      open={item !== null}
      tone="danger"
      title={item ? COPY.confirmDeallocateTitle(item.name, item.project) : ""}
      description={COPY.confirmDeallocateBody}
      confirmLabel={COPY.confirmDeallocate}
      loading={busy}
      onCancel={onCancel}
      onConfirm={() => {
        if (item) onConfirm(item.raw);
        onCancel();
      }}
    />
  );
}
