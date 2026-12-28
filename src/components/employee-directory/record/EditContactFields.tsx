"use client";

import { AdaptiveSelectField, InputField } from "@/components/dashboard/ui/forms";
import { LockedField } from "@/components/employee-directory/record/LockedField";
import { RECORD_EDIT_COPY as COPY } from "@/constants/employeeRecord";
import type { EmployeeProfileEditor } from "@/hooks/employee-directory/useEmployeeProfileEditor";
import { digitsOnly, PHONE_COUNTRY_OPTIONS } from "@/utils/phoneCountries";

export function EditContactFields({ editor, locked }: { editor: EmployeeProfileEditor; locked: boolean }) {
  const { form, patch, saving } = editor;
  if (!form) return null;
  return (
    <>
      <InputField label="Name" required value={form.name} onChange={(name) => patch({ name })} disabled={saving} />
      {locked ? (
        <LockedField label="Work email" value={form.email} />
      ) : (
        <InputField label="Work email" type="email" required value={form.email} onChange={(email) => patch({ email })} disabled={saving} />
      )}
      <AdaptiveSelectField
        label="Country code"
        required
        value={form.phone_country ?? ""}
        placeholder="Select country code"
        searchPlaceholder="Search country code…"
        options={PHONE_COUNTRY_OPTIONS}
        onChange={(value) => patch({ phone_country: value })}
        disabled={saving}
      />
      <InputField label="Phone number" type="tel" required value={form.phone_number} onChange={(value) => patch({ phone_number: digitsOnly(value) })} disabled={saving} />
      <LockedField label="Personal email" value={form.personal_email.trim() || COPY.notProvided} hint={COPY.personalEmailHint} />
    </>
  );
}
