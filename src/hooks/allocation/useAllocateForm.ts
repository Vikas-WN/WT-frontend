"use client";

import { useEffect, useMemo, useState } from "react";

import { ALLOCATE_FORM_COPY as COPY, ALLOCATE_STEPS, CUSTOM_ROLE_VALUE, type AllocateStep } from "@/constants/allocateForm";
import { fetchEmployeeAllocations } from "@/hooks/allocation/useEmployeeProjects";
import { useAllocationEmployees } from "@/hooks/useAllocationEmployees";
import { useAllocationPercentages } from "@/hooks/useAllocationPercentages";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { hrmsService } from "@/services/hrms.service";
import type { AllocationPercentRow } from "@/types/allocationPercent";
import { checkAllocationForm, employeeStepError, firstDayWithRoom, noRoomError, projectStepError, usedPercentInDates } from "@/utils/allocationFormCheck";
import { createEmptyAllocationForm, type AllocationFormState } from "@/utils/allocationFormState";
import { isValidAllocationPercentForDesignation } from "@/utils/allocationPercent";
import { roleNameError } from "@/utils/dashboard/validation";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

export type AllocateProjectOption = { code: string; name: string; start_date?: string | null; end_date?: string | null };

export interface AllocateFormOptions {
  open: boolean;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
  projects: AllocateProjectOption[];
  allocationRoles: string[];
  allocationPercentOptions: AllocationPercentRow[];
  enabled: boolean;
  editingAllocationId?: string;
  initialForm?: AllocationFormState;
}

/** The allocate form: three steps for a new allocation, one page for an existing one. */
export function useAllocateForm({ open, onClose, onSaved, projects, allocationRoles, allocationPercentOptions, enabled, editingAllocationId = "", initialForm }: AllocateFormOptions) {
  // UI state: the form as typed, a role that isn't in the list yet, the step, and whether it is being saved.
  const [form, setForm] = useState<AllocationFormState>(createEmptyAllocationForm());
  const [customRole, setCustomRole] = useState("");
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState<AllocateStep>("Employee");
  const { data: employees = [] } = useAllocationEmployees(open && enabled);

  const isEdit = Boolean(editingAllocationId);
  const isCustomRole = form.role === CUSTOM_ROLE_VALUE;
  const role = isCustomRole ? customRole.trim() : form.role.trim();
  const roleError = isCustomRole ? roleNameError(customRole) : null;
  const { data: rolePercentOptions = [] } = useAllocationPercentages(role, enabled && Boolean(role));
  const percentOptions = rolePercentOptions.length ? rolePercentOptions : allocationPercentOptions;

  // A share that the newly chosen role doesn't allow is taken out, so it can't be sent by accident.
  useEffect(() => {
    if (!open || !role || !form.allocated_percent) return;
    if (!isValidAllocationPercentForDesignation(form.allocated_percent, role, percentOptions)) setForm((prev) => ({ ...prev, allocated_percent: "" }));
  }, [open, role, percentOptions, form.allocated_percent]);

  // Opening starts from the given values; closing forgets everything.
  useEffect(() => {
    if (!open) {
      setForm(createEmptyAllocationForm());
      setCustomRole("");
      setSaving(false);
      setStep("Employee");
      return;
    }
    if (!initialForm) return;
    const known = allocationRoles.includes(initialForm.role);
    setForm({ ...initialForm, role: known ? initialForm.role : initialForm.role ? CUSTOM_ROLE_VALUE : "" });
    if (!known && initialForm.role) setCustomRole(initialForm.role);
  }, [open, initialForm, allocationRoles]);

  const save = async () => {
    const email = form.employee_email.trim();
    const projectCode = form.project_code.trim();
    const checked = checkAllocationForm(form, {
      role,
      roleError,
      percentOptions,
      employee: employees.find((row) => row.employeeEmail === email.toLowerCase()),
      project: projects.find((project) => project.code.trim().toUpperCase() === projectCode.toUpperCase()),
    });
    if (!checked.ok) return showErrorToast(checked.error);
    const { startDate, endDate, lockedInDate } = checked;
    const percent = Number(form.allocated_percent);
    setSaving(true);
    try {
      // The server has the last word on capacity: when this lookup fails, saving goes on.
      const allocations = await fetchEmployeeAllocations(email).catch(() => null);
      const used = allocations ? usedPercentInDates(allocations, startDate, endDate, editingAllocationId) : 0;
      if (percent > Math.max(0, 100 - used)) return showErrorToast(noRoomError(used, firstDayWithRoom(allocations ?? [], startDate, percent, editingAllocationId)));
      if (isCustomRole) await hrmsService.createAllocationRole({ name: role });
      const payload = {
        employeeEmail: email,
        projectCode,
        role: role || null,
        allocatedPercent: percent,
        startDate,
        endDate,
        allocationType: form.allocation_type,
        billingStatus: form.allocation_type === "NONBILLABLE" ? null : form.billing_status,
        lockedInDate,
      };
      if (isEdit) await hrmsService.updateAllocation(editingAllocationId, payload);
      else await hrmsService.createAllocation(payload);
      showSuccessToast(isEdit ? COPY.updated : COPY.created);
      await onSaved();
      onClose();
    } catch (error) {
      showErrorToast(toUserFriendlyApiErrorMessage(error, COPY.saveFailed));
    } finally {
      setSaving(false);
    }
  };

  const goOn = () => {
    if (isEdit || step === "Details") return void save();
    const error = step === "Employee" ? employeeStepError(form) : projectStepError(form);
    if (error) return showErrorToast(error);
    setStep(step === "Employee" ? "Project" : "Details");
  };

  return {
    form,
    set: (values: Partial<AllocationFormState>) => setForm((prev) => ({ ...prev, ...values })),
    step,
    stepIndex: ALLOCATE_STEPS.indexOf(step),
    isEdit,
    role,
    roleOptions: useMemo(() => [{ value: CUSTOM_ROLE_VALUE, label: COPY.customRole }, ...allocationRoles.map((name) => ({ value: name, label: name }))], [allocationRoles]),
    isCustomRole,
    customRole,
    setCustomRole,
    roleError,
    percentOptions,
    /** The allocation being edited; its own share doesn't count as taken. */
    editingId: editingAllocationId,
    saving,
    goOn,
    goBack: () => setStep(step === "Details" ? "Project" : "Employee"),
  };
}

export type AllocateFormState = ReturnType<typeof useAllocateForm>;
