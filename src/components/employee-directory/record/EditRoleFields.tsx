"use client";

import { AdaptiveSelectField } from "@/components/dashboard/ui/forms";
import { LockedField } from "@/components/employee-directory/record/LockedField";
import { DesignationCombobox } from "@/components/employee-onboarding/DesignationCombobox";
import type { EmployeeProfileEditor } from "@/hooks/employee-directory/useEmployeeProfileEditor";
import { showErrorToast } from "@/lib/toast";
import { designationLengthError } from "@/utils/dashboard/validation";

function consultantPlaceholder({ form, designationsLoading, designationOptions, consultantHasBands }: EmployeeProfileEditor) {
  if (!form?.department.trim()) return "Select department first";
  if (designationsLoading) return "Loading designations…";
  if (designationOptions.length) return "Select designation";
  return consultantHasBands ? "No designations for this department" : "No bands available";
}

/** Department, band and designation: each choice narrows the next one. */
export function EditRoleFields({ editor, locked, canCreateDesignation }: { editor: EmployeeProfileEditor; locked: boolean; canCreateDesignation: boolean }) {
  const { form, patch, saving, saveAttempted, isConsultant, bandOptions, departmentOptions, designationOptions, designationsLoading } = editor;
  if (!form) return null;
  const band = form.band_id.trim();
  const hasDepartment = Boolean(form.department.trim());
  const missingRole = saveAttempted && !form.role.trim() ? "Designation is required." : undefined;

  if (locked) {
    return (
      <>
        <LockedField label="Department" value={form.department} />
        {isConsultant ? null : <LockedField label="Band" value={bandOptions.find((option) => option.value === band)?.label ?? band} />}
        <LockedField label="Designation" value={form.role} />
      </>
    );
  }

  return (
    <>
      <AdaptiveSelectField
        label="Department"
        required
        value={form.department}
        placeholder="Select department"
        searchPlaceholder="Search departments…"
        options={departmentOptions}
        onChange={(department) => patch({ department, band_id: "", role: "" })}
        disabled={saving}
      />
      {isConsultant ? null : (
        <AdaptiveSelectField
          label="Band"
          required
          value={band}
          placeholder={!hasDepartment ? "Select department first" : bandOptions.length ? "Select band" : "No bands available"}
          searchPlaceholder="Search bands…"
          options={bandOptions}
          onChange={(id) => patch({ band_id: id, role: "" })}
          disabled={saving || !hasDepartment || !bandOptions.length}
          error={saveAttempted && !band ? "Band is required." : undefined}
        />
      )}
      {isConsultant ? (
        <AdaptiveSelectField
          label="Designation"
          required
          value={form.role}
          loading={designationsLoading}
          loadingLabel="Loading designations…"
          placeholder={consultantPlaceholder(editor)}
          searchPlaceholder="Search designations…"
          options={designationOptions}
          onChange={(role) => patch({ role })}
          disabled={saving || !hasDepartment || designationsLoading || !designationOptions.length}
          error={designationLengthError(form.role) || missingRole}
        />
      ) : (
        <DesignationCombobox
          bandId={Number(band) || 0}
          department={form.department.trim()}
          value={form.role}
          required
          disabled={saving}
          canCreate={canCreateDesignation}
          error={missingRole}
          onChange={(role) => patch({ role })}
          onError={showErrorToast}
          onCreated={editor.onDesignationCreated}
        />
      )}
    </>
  );
}
