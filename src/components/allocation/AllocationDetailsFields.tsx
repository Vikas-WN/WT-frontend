import { AllocatedPercentSelect } from "@/components/allocation/AllocatedPercentSelect";
import { InputField, SelectField } from "@/components/dashboard/ui/forms";
import { ALLOCATE_FORM_COPY as COPY } from "@/constants/allocateForm";
import { ALLOCATION_STATUS_OPTIONS, type AllocationBillingStatus } from "@/constants/allocationOptions";
import type { AllocateFormState } from "@/hooks/allocation/useAllocateForm";
import { ALLOCATION_STATUS_SELECT_OPTIONS, ALLOCATION_TYPE_SELECT_OPTIONS, allocationTypeForBillingStatus } from "@/utils/allocationDefaults";

/** Role, share, type, status and dates. */
export function AllocationDetailsFields({ state, enabled }: { state: AllocateFormState; enabled: boolean }) {
  const { form, set } = state;
  const nonBillable = form.allocation_type === "NONBILLABLE";
  return (
    <>
      <SelectField label={COPY.role} required value={form.role} placeholder={COPY.selectRole} options={state.roleOptions} onChange={(role) => set({ role })} />
      {state.isCustomRole ? <InputField label={COPY.newRole} required value={state.customRole} onChange={state.setCustomRole} placeholder={COPY.newRolePlaceholder} error={state.roleError} /> : null}
      <AllocatedPercentSelect required designation={state.role} enabled={enabled} allocationPercentOptions={state.percentOptions} value={form.allocated_percent} onChange={(allocated_percent) => set({ allocated_percent })} />
      <SelectField
        label={COPY.type}
        placeholder={COPY.selectType}
        required
        value={form.allocation_type}
        options={ALLOCATION_TYPE_SELECT_OPTIONS}
        // NB has no status: drop any status that was picked before.
        onChange={(type) => set({ allocation_type: type, billing_status: type === "NONBILLABLE" ? "" : form.billing_status, locked_in_date: type === "LOCKED" ? form.locked_in_date || form.start_date : "" })}
      />
      {nonBillable ? null : (
        <SelectField
          label={COPY.status}
          placeholder={COPY.selectStatus}
          required
          value={form.billing_status}
          options={ALLOCATION_STATUS_SELECT_OPTIONS}
          onChange={(value) => set({ billing_status: ALLOCATION_STATUS_OPTIONS.some((option) => option.value === value) ? (value as AllocationBillingStatus) : "", allocation_type: allocationTypeForBillingStatus(value as AllocationBillingStatus, form.allocation_type) })}
        />
      )}
      {form.allocation_type === "LOCKED" ? <InputField label={COPY.lockedIn} required type="date" value={form.locked_in_date} onChange={(locked_in_date) => set({ locked_in_date })} /> : null}
      <InputField label={COPY.start} required type="date" value={form.start_date} onChange={(start_date) => set({ start_date, locked_in_date: form.allocation_type === "LOCKED" && !form.locked_in_date ? start_date : form.locked_in_date })} />
      <InputField label={COPY.end} required={!nonBillable} type="date" value={form.end_date} onChange={(end_date) => set({ end_date })} description={nonBillable ? COPY.endHint : undefined} />
    </>
  );
}
