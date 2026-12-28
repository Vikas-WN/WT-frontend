import type { AllocationPercentRow } from "@/types/allocationPercent";
import { formatApiDateDisplay, parseApiDate, validateRequiredApiDate } from "@/utils/apiDate";
import type { AllocationFormState } from "@/utils/allocationFormState";
import { sumOverlappingProjectAllocatedPercent } from "@/utils/allocationList";
import { allocationPercentOptionsForDesignation, isValidAllocationPercentForDesignation } from "@/utils/allocationPercent";
import { validateAllocationWithinProjectDates } from "@/utils/allocationProjectDates";
import { isEligibleForProjectAllocation } from "@/utils/userStatus";

export interface AllocationFormContext {
  role: string;
  roleError: string | null;
  percentOptions: AllocationPercentRow[];
  employee?: { status?: string | null; doj?: string | null };
  project?: { start_date?: string | null; end_date?: string | null };
}

export type AllocationFormResult = { ok: false; error: string } | { ok: true; startDate: string; endDate: string | null; lockedInDate: string | null };

const fail = (error: string): AllocationFormResult => ({ ok: false, error });

export const employeeStepError = (form: AllocationFormState) => (form.employee_email.trim() ? null : "Please select an employee.");
export const projectStepError = (form: AllocationFormState) => (form.project_code.trim() ? null : "Please select a project.");

/** Every rule of the allocate form that can be checked without the server, in the order the fields are shown. */
export function checkAllocationForm(form: AllocationFormState, { role, roleError, percentOptions, employee, project }: AllocationFormContext): AllocationFormResult {
  const missing = employeeStepError(form) ?? projectStepError(form);
  if (missing) return fail(missing);
  if (!role) return fail("Please select or enter a project role.");
  if (roleError) return fail(roleError);
  const percent = Number(form.allocated_percent);
  if (!form.allocated_percent || percent <= 0 || percent > 100) return fail("Please select a valid allocation %.");
  if (!isValidAllocationPercentForDesignation(form.allocated_percent, role, percentOptions)) {
    const allowed = allocationPercentOptionsForDesignation(role, percentOptions).map((option) => option.label).join(", ");
    return fail(allowed ? `Allocation % must be one of: ${allowed} for ${role}.` : `Allocation % is not valid for ${role}.`);
  }
  if (!form.allocation_type) return fail("Please select allocation type.");
  // NB (non-billable) has no status, so it is neither shown nor required then.
  const nonBillable = form.allocation_type === "NONBILLABLE";
  if (!nonBillable && !form.billing_status) return fail("Please select status.");

  const start = validateRequiredApiDate(form.start_date, "Start date");
  if (!start.ok) return fail(start.error);
  if (employee?.status && !isEligibleForProjectAllocation(employee.status)) {
    return fail("This employee has not completed onboarding yet. Allocation is allowed only after onboarding is complete and the employee is Active.");
  }
  const from = parseApiDate(start.date);
  const joined = parseApiDate(employee?.doj ?? "");
  if (joined && from && from < joined) return fail(`Allocation start date cannot be before date of joining (${formatApiDateDisplay(employee?.doj)}).`);

  // NB may be open-ended: no end date means it runs until someone ends it.
  let endDate: string | null = null;
  if (!nonBillable || String(form.end_date ?? "").trim()) {
    const end = validateRequiredApiDate(form.end_date, "End date");
    if (!end.ok) return fail(end.error);
    endDate = end.date;
  }
  const to = endDate ? parseApiDate(endDate) : null;
  if (from && to && !(from < to)) return fail("End date must be after the start date.");
  const outside = project ? validateAllocationWithinProjectDates(start.date, endDate, project) : null;
  if (outside) return fail(outside);

  let lockedInDate: string | null = null;
  if (form.allocation_type === "LOCKED") {
    const locked = validateRequiredApiDate((form.locked_in_date || form.start_date).trim(), "Locked-in date");
    if (!locked.ok) return fail(locked.error);
    lockedInDate = locked.date;
  }
  return { ok: true, startDate: start.date, endDate, lockedInDate };
}

/** The share already on projects in these dates. When editing, the allocation's own old share doesn't count. */
export function usedPercentInDates(allocations: Record<string, unknown>[], start: string, end: string | null, ownPercent?: string): number {
  const used = sumOverlappingProjectAllocatedPercent(allocations, start, end);
  const own = Number(ownPercent || 0);
  return Number.isFinite(own) ? Math.max(0, used - own) : used;
}

export const noRoomError = (used: number) => `Only ${Math.max(0, 100 - used)}% is available to allocate (projects use ${used}%; talent pool is free capacity).`;
