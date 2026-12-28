"use client";

import { DatePickerField, DropdownSelectField, InputField } from "@/components/dashboard/ui/forms";
import { FormSection } from "@/components/dashboard/ui/FormSection";
import { FormGridSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { EmployeeIdField } from "@/components/employee-onboarding/EmployeeIdField";
import { OnboardReadinessAside } from "@/components/employee-onboarding/OnboardReadinessAside";
import { OnboardRoleFields } from "@/components/employee-onboarding/OnboardRoleFields";
import { ONBOARDING_COPY as COPY } from "@/constants/onboarding";
import type { OnboardForm } from "@/hooks/onboarding/useOnboardForm";

const FIELDS = "grid gap-4 sm:grid-cols-2";

function StartFields({ onboard: { form, patch, isIntern } }: { onboard: OnboardForm }) {
  if (!isIntern) return <DatePickerField label="Date of joining" required value={form.doj} onChange={(doj) => patch({ doj })} />;
  return (
    <>
      <DatePickerField label="Date of internship" required value={form.doi} onChange={(doi) => patch({ doi })} />
      <InputField label="Internship duration (months)" required inputMode="numeric" value={form.internship_duration} onChange={(value) => patch({ internship_duration: value.replace(/\D/g, "") })} />
    </>
  );
}

function WorkFields({ onboard: { form, patch, options, managers } }: { onboard: OnboardForm }) {
  return (
    <>
      <DropdownSelectField label="Work mode" required value={form.work_mode} options={options.work_modes} onChange={(value) => patch({ work_mode: value })} />
      <DropdownSelectField label="Work location" required value={form.work_location_type} options={options.work_location_types} onChange={(value) => patch({ work_location_type: value })} />
      <DropdownSelectField label="Category" required value={form.category} options={options.categories} onChange={(value) => patch({ category: value })} />
      <DropdownSelectField label="Reporting manager" required placeholder={managers.length ? "Select" : "No employees available"} disabled={!managers.length} value={form.reporting_manager_id} options={managers} onChange={(value) => patch({ reporting_manager_id: value })} />
    </>
  );
}

/** HR creates a new hire: the form, and beside it what is still missing. */
export function HrOnboardForm({ onboard }: { onboard: OnboardForm }) {
  const { form, patch, loading } = onboard;
  return (
    <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <section aria-label={COPY.formLabel} className="wt-content-panel px-4 py-5 sm:px-6">
        {loading ? (
          <FormGridSkeleton fields={12} />
        ) : (
          <div className="wt-form-split">
            <FormSection title={COPY.identity} description={COPY.identityHint}>
              <div className={FIELDS}>
                <EmployeeIdField value={form.emp_id} onChange={(value) => patch({ emp_id: value })} />
                <InputField label="Name" required value={form.name} onChange={(name) => patch({ name })} />
                <InputField label="Work email" type="email" required value={form.email} onChange={(email) => patch({ email })} />
              </div>
            </FormSection>
            <FormSection title={COPY.role} description={COPY.roleHint}>
              <div className={FIELDS}><OnboardRoleFields onboard={onboard} /></div>
            </FormSection>
            <FormSection title={COPY.work} description={COPY.workHint}>
              <div className={FIELDS}><WorkFields onboard={onboard} /></div>
            </FormSection>
            <FormSection title={COPY.start} description={COPY.startHint}>
              <div className={FIELDS}><StartFields onboard={onboard} /></div>
            </FormSection>
          </div>
        )}
      </section>
      <OnboardReadinessAside onboard={onboard} />
    </div>
  );
}
