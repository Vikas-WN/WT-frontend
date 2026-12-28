"use client";

import { DropdownSelectField } from "@/components/dashboard/ui/forms";
import { DesignationCombobox } from "@/components/employee-onboarding/DesignationCombobox";
import type { OnboardForm } from "@/hooks/onboarding/useOnboardForm";
import { showErrorToast } from "@/lib/toast";
import { designationLengthError } from "@/utils/dashboard/validation";

const DEPARTMENT_FIRST = "Select department first";

function BandField({ onboard }: { onboard: OnboardForm }) {
  const { form, patch, bandOptions, isIntern, internBandLabel } = onboard;
  const hasDepartment = Boolean(form.department.trim());
  if (isIntern) {
    const band = form.band_id > 0 ? String(form.band_id) : "";
    return <DropdownSelectField label="Band" required disabled placeholder={hasDepartment ? "Select" : DEPARTMENT_FIRST} value={hasDepartment ? band : ""} options={band ? [{ value: band, label: internBandLabel || "B8 - Intern" }] : []} onChange={() => {}} />;
  }
  return (
    <DropdownSelectField
      label="Band"
      required
      placeholder={!hasDepartment ? DEPARTMENT_FIRST : bandOptions.length ? "Select" : "No bands available"}
      value={form.band_id ? String(form.band_id) : ""}
      disabled={!hasDepartment || !bandOptions.length}
      options={bandOptions}
      onChange={(value) => patch({ band_id: Number(value) || 0, role: "" })}
    />
  );
}

function DesignationField({ onboard }: { onboard: OnboardForm }) {
  const { form, patch, isConsultant, bandOptions, designations, designationBandId } = onboard;
  const department = form.department.trim();
  const error = designationLengthError(form.role);
  if (!isConsultant) {
    return <DesignationCombobox bandId={designationBandId} department={department} value={form.role} required canCreate error={error} onChange={(role) => patch({ role })} onError={showErrorToast} onCreated={onboard.onDesignationCreated} />;
  }
  const empty = bandOptions.length ? "No designations for this department" : "No bands available";
  return (
    <DropdownSelectField
      label="Designation"
      required
      value={form.role}
      loading={designations.loading}
      loadingLabel="Loading designations…"
      placeholder={!department ? DEPARTMENT_FIRST : designations.options.length ? "Select" : empty}
      disabled={!department || designations.loading || !designations.options.length}
      options={designations.options}
      onChange={(role) => patch({ role })}
      error={error}
    />
  );
}

/** User type, portal role, department, band and designation: each choice narrows the next one. */
export function OnboardRoleFields({ onboard }: { onboard: OnboardForm }) {
  const { form, patch, options, portalRoles, isConsultant, isIntern, internBandId } = onboard;
  return (
    <>
      <DropdownSelectField
        label="User type"
        required
        value={form.user_type}
        options={options.user_types}
        onChange={(value) => patch({ user_type: value, band_id: value === "INTERN" ? internBandId : 0, role: "" })}
      />
      <DropdownSelectField label="Portal role" required value={form.portal_role} options={portalRoles} onChange={(value) => patch({ portal_role: value })} />
      <DropdownSelectField label="Department" required value={form.department} options={options.departments} onChange={(value) => patch({ department: value, band_id: isIntern ? internBandId : 0, role: "" })} />
      {isConsultant ? null : <BandField onboard={onboard} />}
      <DesignationField onboard={onboard} />
    </>
  );
}
