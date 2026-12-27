import {
  ALLOCATION_STATUS_OPTIONS,
  ALLOCATION_TYPE_OPTIONS,
  type AllocationBillingStatus,
} from "@/constants/allocationOptions";

/** When status is Talent Pool, allocation type defaults to Deployable (notebook workflow). */
export function allocationTypeForBillingStatus(
  status: AllocationBillingStatus | "",
  currentType: string
): string {
  if (status === "TALENT_POOL") return "DEPLOYABLE";
  return currentType;
}

export function toLabeledSelectOptions(
  options: readonly { value: string; label: string }[]
): Array<{ value: string; label: string }> {
  return options.map((option) => ({ value: option.value, label: option.label }));
}

export const ALLOCATION_TYPE_SELECT_OPTIONS = toLabeledSelectOptions(ALLOCATION_TYPE_OPTIONS);
export const ALLOCATION_STATUS_SELECT_OPTIONS = toLabeledSelectOptions(ALLOCATION_STATUS_OPTIONS);

/**
 * The allocate form opened from the talent pool ("Allocate" on a talent-pool person): who, and Deployable. Billing is
 * left for HR to choose (it is required). It used to be pre-set to Talent Pool, which made the new *project* count as
 * talent pool too, so the person stayed 100% in the talent pool on top of 100% on the project.
 */
export function talentPoolAllocatePrefill(email: string): {
  employee_email: string;
  allocation_type: "DEPLOYABLE";
  billing_status: "";
} {
  return { employee_email: email, allocation_type: "DEPLOYABLE", billing_status: "" };
}
