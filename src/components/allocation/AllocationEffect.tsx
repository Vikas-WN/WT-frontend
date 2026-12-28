import { CapacityBar } from "@/components/dashboard/allocation/CapacityBar";
import { ALLOCATE_FORM_COPY as COPY } from "@/constants/allocateForm";
import type { AllocationRecord } from "@/types/allocationView";
import { firstDayWithRoom, roomHint, usedPercentInDates } from "@/utils/allocationFormCheck";
import type { AllocationFormState } from "@/utils/allocationFormState";

/** What saving would do to the person's time, by the same rule that saving checks. */
export function AllocationEffect({ allocations, form, editingId }: { allocations: AllocationRecord[]; form: AllocationFormState; editingId: string }) {
  const added = Number(form.allocated_percent);
  if (!added || !form.start_date) return null;
  const used = usedPercentInDates(allocations, form.start_date, form.end_date || null, editingId);
  const over = used + added > 100;
  return (
    <section aria-label={COPY.effect} aria-live="polite" className="space-y-1.5 border-t border-wt-border pt-3">
      <h4 className="text-sm font-medium text-wt-text">{COPY.effect}</h4>
      <CapacityBar used={used + added} />
      <p className={over ? "text-xs text-wt-danger" : "text-xs text-wt-text-muted"}>{over ? `${COPY.effectOver(Math.max(0, 100 - used))} ${roomHint(firstDayWithRoom(allocations, form.start_date, added, editingId))}` : COPY.effectHint(used, added)}</p>
    </section>
  );
}
