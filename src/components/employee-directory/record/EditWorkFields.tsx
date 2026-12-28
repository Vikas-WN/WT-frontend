"use client";

import { AdaptiveSelectField, DatePickerField } from "@/components/dashboard/ui/forms";
import { ExitDateFields } from "@/components/employee-directory/record/ExitDateFields";
import { LockedField } from "@/components/employee-directory/record/LockedField";
import type { EmployeeProfileEditor } from "@/hooks/employee-directory/useEmployeeProfileEditor";
import { formatEmployeeStatusLabel } from "@/utils/userStatus";

const WORK_LOCATIONS = ["OFFSHORE", "ONSITE", "HYBRID", "REMOTE"];

export function EditStatusFields({ editor, locked }: { editor: EmployeeProfileEditor; locked: boolean }) {
  const { form, patch, saving, statusOptions } = editor;
  if (!form) return null;
  if (locked) return <LockedField label="Status" value={formatEmployeeStatusLabel(form.user_status)} />;
  return (
    <>
      <AdaptiveSelectField
        label="Status"
        required
        value={form.user_status}
        options={statusOptions.map((status) => ({ value: status, label: formatEmployeeStatusLabel(status) }))}
        clearSelectionOnEmptyInput={false}
        onChange={(status) => patch({ user_status: status || form.user_status })}
        disabled={saving}
      />
      <ExitDateFields editor={editor} />
    </>
  );
}

export function EditWorkFields({ editor, locked }: { editor: EmployeeProfileEditor; locked: boolean }) {
  const { form, patch, saving, workModeOptions } = editor;
  if (!form) return null;
  if (locked) {
    return (
      <>
        <LockedField label="Work mode" value={form.work_mode} />
        <LockedField label="Work location" value={form.work_location_type} />
        <LockedField label="Date of joining" value={form.doj} />
      </>
    );
  }
  return (
    <>
      <AdaptiveSelectField label="Work mode" required value={form.work_mode} options={workModeOptions} onChange={(value) => patch({ work_mode: value })} disabled={saving} />
      <AdaptiveSelectField label="Work location" required value={form.work_location_type} options={WORK_LOCATIONS} onChange={(value) => patch({ work_location_type: value })} disabled={saving} />
      <DatePickerField label="Date of joining" value={form.doj} onChange={(value) => patch({ doj: value })} disabled={saving} />
    </>
  );
}
