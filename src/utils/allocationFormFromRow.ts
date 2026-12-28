import type { AllocationRecord } from "@/types/allocationView";
import { createEmptyAllocationForm, type AllocationFormState } from "@/utils/allocationFormState";
import { allocationRowId } from "@/utils/allocationList";
import { resolveAllocatedPercentFromRow } from "@/utils/allocationPercent";

const TYPES = ["DEPLOYABLE", "STAFFING", "LOCKED", "NONBILLABLE", "NONDEPLOYABLE", "OFFBOARDED"];
const BILLING = ["BILLED", "BUFFER", "INVESTMENT", "TALENT_POOL"];

/** One listed allocation as the edit form's starting values. */
export function allocationFormFromRow(row: AllocationRecord): AllocationFormState {
  const text = (...keys: string[]) => String(keys.map((key) => row[key]).find((value) => value !== undefined && value !== null) ?? "").trim();
  const percent = resolveAllocatedPercentFromRow(row);
  const type = text("allocation_type", "allocationType").toUpperCase();
  // Written like the backend reads it: "Talent Pool" and "talent-pool" are TALENT_POOL.
  const billing = text("billing_status", "billingStatus").toUpperCase().replace(/[- ]/g, "_");
  return {
    ...createEmptyAllocationForm(),
    allocation_id: allocationRowId(row),
    employee_email: text("employee_email", "employeeEmail", "email"),
    project_code: text("project_code", "projectCode"),
    role: text("role"),
    allocated_percent: percent != null ? String(percent) : "",
    start_date: text("start_date", "startDate"),
    end_date: text("end_date", "endDate"),
    allocation_type: TYPES.includes(type) ? type : "DEPLOYABLE",
    // An unknown status stays empty, so the form asks for one. Guessing would change what a client is billed.
    billing_status: (BILLING.includes(billing) ? billing : "") as AllocationFormState["billing_status"],
    locked_in_date: text("locked_in_date", "lockedInDate"),
  };
}
