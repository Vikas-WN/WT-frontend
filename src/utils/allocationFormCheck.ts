import type { AllocationPercentRow } from "@/types/allocationPercent";
import { formatApiDateDisplay, parseApiDate, toApiDate, validateRequiredApiDate } from "@/utils/apiDate";
import type { AllocationFormState } from "@/utils/allocationFormState";
import { allocationRowId, busiestDayProjectPercent } from "@/utils/allocationList";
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

/** The share taken on the busiest of these dates. When editing, the allocation itself (`editingId`) doesn't count. */
export function usedPercentInDates(allocations: Record<string, unknown>[], start: string, end: string | null, editingId = ""): number {
  const others = editingId ? allocations.filter((row) => allocationRowId(row) !== editingId) : allocations;
  return busiestDayProjectPercent(others, start, end);
}

/** The first day after `start` from which `percent` stays free (dd/mm/yyyy), or null when something without an end date is in the way. */
export function firstDayWithRoom(allocations: Record<string, unknown>[], start: string, percent: number, editingId = ""): string | null {
  const from = parseApiDate(start);
  if (!from) return null;
  const next = allocations.flatMap((row) => {
    const end = parseApiDate(String(row.end_date ?? row.endDate ?? ""));
    return end && end >= from ? [new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1)] : [];
  });
  const days = next.sort((a, b) => a.getTime() - b.getTime()).map(toApiDate);
  return days.find((day) => usedPercentInDates(allocations, day, null, editingId) + percent <= 100) ?? null;
}

export const roomHint = (day: string | null) => (day ? `There is room from ${day}.` : "To allocate ahead, first give the allocation in the way an end date.");

export const noRoomError = (used: number, day: string | null) => `Only ${Math.max(0, 100 - used)}% is free in these dates (projects use ${used}%). ${roomHint(day)}`;
