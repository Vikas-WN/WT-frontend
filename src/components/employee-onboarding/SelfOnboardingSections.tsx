"use client";

import { DateOfBirthConfirmField } from "@/components/dashboard/ui/DateOfBirthConfirmField";
import { AdaptiveSelectField, FileField, InputField, SelectField, TextAreaField } from "@/components/dashboard/ui/forms";
import { FormSection } from "@/components/dashboard/ui/FormSection";
import { SkillRatingsListInput } from "@/components/dashboard/ui/SkillRatingsListInput";
import { PrivacyCheckbox } from "@/components/dashboard/settings/PrivacyCheckbox";
import { LockedField } from "@/components/employee-directory/record/LockedField";
import { CELEBRATION_PRIVACY_COPY } from "@/constants/celebrationPosts";
import { SELF_ONBOARDING_COPY as COPY } from "@/constants/onboarding";
import type { OnboardOptionsResponse } from "@/types/onboard-options";
import { digitsOnly, PHONE_COUNTRY_OPTIONS } from "@/utils/phoneCountries";
import type { OnboardFiles, SelfOnboardForm } from "@/utils/selfOnboardRequest";

const FIELDS = "grid gap-4 sm:grid-cols-2";

export interface SelfOnboardingSectionProps {
  form: SelfOnboardForm;
  patch: (changes: Partial<SelfOnboardForm>) => void;
  options: OnboardOptionsResponse;
}

export function AboutSection({ form, patch, email }: SelfOnboardingSectionProps & { email: string }) {
  return (
    <FormSection title={COPY.about} description={COPY.aboutHint}>
      <div className={FIELDS}>
        <LockedField label="Work email" value={email} />
        <InputField label="Personal email" type="email" required value={form.personal_email} onChange={(value) => patch({ personal_email: value })} />
        <div className="sm:col-span-2">
          <InputField label="Full name (as per ID)" required value={form.full_name} onChange={(value) => patch({ full_name: value })} />
        </div>
        <AdaptiveSelectField label="Country code" required value={form.phone_country} placeholder="Select country code" searchPlaceholder="Search country code…" options={PHONE_COUNTRY_OPTIONS} onChange={(value) => patch({ phone_country: value })} />
        <InputField label="Phone number" type="tel" inputMode="numeric" required value={form.phone_number} onChange={(value) => patch({ phone_number: digitsOnly(value) })} />
        <div className="sm:col-span-2"><PrivacyCheckbox name="share_phone" title={CELEBRATION_PRIVACY_COPY.phone} hint={CELEBRATION_PRIVACY_COPY.phoneHint} /></div>
        <DateOfBirthConfirmField value={form.date_of_birth} onChange={(value) => patch({ date_of_birth: value })} />
      </div>
    </FormSection>
  );
}

export function ExperienceSection({ form, patch, options, earlierJob }: SelfOnboardingSectionProps & { earlierJob: boolean }) {
  return (
    <>
      <FormSection title={COPY.experience} description={COPY.experienceHint}>
        <div className={FIELDS}>
          <InputField label="Years" required type="number" value={form.yoe} onChange={(value) => patch({ yoe: value })} description="Whole years, for example 2." />
          <InputField label="Months" type="number" value={form.yoe_months} onChange={(value) => patch({ yoe_months: value.replace(/\D/g, "").slice(0, 2) })} description="Extra whole months, 0 to 11." />
          {earlierJob ? <div className="sm:col-span-2"><InputField label="Experience summary" required placeholder="2 years at XYZ Corp" value={form.experience} onChange={(value) => patch({ experience: value })} /></div> : null}
        </div>
      </FormSection>
      <FormSection title={COPY.skills} description={COPY.skillsHint}>
        <div className="space-y-5">
          <SkillRatingsListInput label="Primary skills" required value={form.primary_skills} onChange={(value) => patch({ primary_skills: value })} skillOptions={options.primary_skills} allowCustomSkills />
          <SkillRatingsListInput label="Secondary skills" required value={form.secondary_skills} onChange={(value) => patch({ secondary_skills: value })} skillOptions={options.secondary_skills} allowCustomSkills />
        </div>
      </FormSection>
    </>
  );
}

export function PersonalSection({ form, patch, options }: SelfOnboardingSectionProps) {
  return (
    <FormSection title={COPY.personal} description={COPY.personalHint}>
      <div className={FIELDS}>
        <SelectField label="Gender" placeholder="Select" value={form.gender} options={options.genders} onChange={(value) => patch({ gender: value })} />
        <SelectField label="Marital status" placeholder="Select" value={form.marital_status} options={options.marital_statuses} onChange={(value) => patch({ marital_status: value })} />
        <SelectField label="Blood group" placeholder="Select" value={form.blood_group} options={options.blood_groups} onChange={(value) => patch({ blood_group: value })} />
        <InputField label="Emergency contact name" value={form.emergency_contact_name} onChange={(value) => patch({ emergency_contact_name: value })} />
        <InputField label="Emergency contact number" type="tel" inputMode="numeric" value={form.emergency_contact_number} onChange={(value) => patch({ emergency_contact_number: value })} error={/[^0-9]/.test(form.emergency_contact_number) ? COPY.phoneDigits : null} />
        <TextAreaField label="Local address" className="sm:col-span-2" rows={3} textareaClassName="max-h-36 overflow-y-auto" value={form.local_address} onChange={(value) => patch({ local_address: value })} />
        <TextAreaField label="Permanent address" className="sm:col-span-2" rows={3} textareaClassName="max-h-36 overflow-y-auto" value={form.permanent_address} onChange={(value) => patch({ permanent_address: value })} />
      </div>
    </FormSection>
  );
}

const DOCUMENT = ".pdf,image/*";

export function DocumentsSection({ form, patch, pick, earlierJob }: Omit<SelfOnboardingSectionProps, "options"> & { pick: (key: keyof OnboardFiles, file: File | null) => void; earlierJob: boolean }) {
  return (
    <>
      <FormSection title={COPY.documents} description={COPY.documentsHint}>
        <div className={FIELDS}>
          <div className="sm:col-span-2"><InputField label="Resume (Google Docs link)" type="url" required placeholder="https://docs.google.com/document/d/..." value={form.resume_share_link} onChange={(value) => patch({ resume_share_link: value })} /></div>
          <FileField label="Profile photo" required accept="image/*" cropToSquare onPick={(file) => pick("profile_photo", file)} />
          <FileField label="Aadhaar" required accept={DOCUMENT} onPick={(file) => pick("aadhaar", file)} />
          <FileField label="PAN card" required accept={DOCUMENT} onPick={(file) => pick("pan_card", file)} />
        </div>
      </FormSection>
      {earlierJob ? (
        <FormSection title={COPY.earlierJob} description={COPY.earlierJobHint}>
          <div className={FIELDS}>
            <FileField label="Relieving letter" accept={DOCUMENT} onPick={(file) => pick("reliving_letter", file)} />
            <FileField label="Payslips of the last 3 months" accept={DOCUMENT} onPick={(file) => pick("salary_slips", file)} />
          </div>
        </FormSection>
      ) : null}
    </>
  );
}
