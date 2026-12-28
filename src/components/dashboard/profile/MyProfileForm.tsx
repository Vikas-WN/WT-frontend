"use client";

import { DateOfBirthConfirmField } from "@/components/dashboard/ui/DateOfBirthConfirmField";
import { FileField, InputField, SelectField, TextAreaField } from "@/components/dashboard/ui/forms";
import { FormActionBar } from "@/components/dashboard/ui/FormActionBar";
import { FormSection } from "@/components/dashboard/ui/FormSection";
import { SkillRatingsListInput } from "@/components/dashboard/ui/SkillRatingsListInput";
import { MY_PROFILE_COPY as COPY } from "@/constants/myProfile";
import type { MyProfileEditor } from "@/hooks/profile/useMyProfileEditor";
import { digitsOnly, PHONE_COUNTRY_OPTIONS } from "@/utils/phoneCountries";

const FIELDS = "grid max-w-3xl gap-4 sm:grid-cols-2";
const twoDigits = (value: string) => value.replace(/\D/g, "").slice(0, 2);

function PersonalFields({ editor }: { editor: MyProfileEditor }) {
  const { form, patch } = editor;
  if (!form) return null;
  return (
    <div className={FIELDS}>
      <DateOfBirthConfirmField value={form.date_of_birth} onChange={(value) => patch({ date_of_birth: value })} />
      <SelectField label="Gender" placeholder="Select" value={form.gender} options={editor.genders} onChange={(value) => patch({ gender: value })} />
      <SelectField label="Marital status" placeholder="Select" value={form.marital_status} options={editor.maritalStatuses} onChange={(value) => patch({ marital_status: value })} />
      <SelectField label="Blood group" placeholder="Select" value={form.blood_group} options={editor.bloodGroups} onChange={(value) => patch({ blood_group: value })} />
      <InputField label="Emergency contact name" value={form.emergency_contact_name} onChange={(value) => patch({ emergency_contact_name: value })} />
      <InputField label="Emergency contact number" type="tel" inputMode="numeric" value={form.emergency_contact_number} onChange={(value) => patch({ emergency_contact_number: value.replace(/[^\d+\-\s()]/g, "") })} />
      <TextAreaField label="Current address" className="sm:col-span-2" rows={3} textareaClassName="max-h-36 overflow-y-auto" value={form.local_address} onChange={(value) => patch({ local_address: value })} />
      <TextAreaField label="Permanent address" className="sm:col-span-2" rows={3} textareaClassName="max-h-36 overflow-y-auto" value={form.permanent_address} onChange={(value) => patch({ permanent_address: value })} />
    </div>
  );
}

function ExperienceFields({ editor }: { editor: MyProfileEditor }) {
  const { form, patch } = editor;
  if (!form) return null;
  return (
    <div className={FIELDS}>
      <InputField label="Years" description={COPY.yearsHelp} required inputMode="numeric" value={form.yoe} onChange={(value) => patch({ yoe: twoDigits(value) })} />
      <InputField label="Months" description={COPY.monthsHelp} inputMode="numeric" value={form.yoe_months} onChange={(value) => patch({ yoe_months: twoDigits(value) })} />
      <div className="sm:col-span-2">
        <InputField label="Experience summary" description={COPY.summaryHelp} value={form.experience_summary} onChange={(value) => patch({ experience_summary: value.slice(0, 120) })} />
      </div>
    </div>
  );
}

/** A person edits their own profile. */
export function MyProfileForm({ editor, saving }: { editor: MyProfileEditor; saving: boolean }) {
  const { form, patch, stored } = editor;
  if (!form) return null;
  return (
    <section className="wt-content-panel" aria-label={COPY.formTitle}>
      <div className="wt-form-split px-4 py-5 sm:px-6">
        <FormSection title={COPY.contact} description={COPY.contactHint}>
          <div className={FIELDS}>
            <SelectField label="Country code" required value={form.phone_country ?? ""} options={PHONE_COUNTRY_OPTIONS} onChange={(value) => patch({ phone_country: value })} placeholder="Search country code" />
            <InputField label="Phone number" required value={form.phone_number} onChange={(value) => patch({ phone_number: digitsOnly(value) })} />
            <div className="sm:col-span-2">
              <FileField label="Profile picture" required={!stored.photo} accept="image/*" cropToSquare onPick={editor.setPhoto} currentFileName={stored.photo || undefined} currentPreviewSrc={editor.photoPreview || undefined} />
            </div>
          </div>
        </FormSection>
        <FormSection title={COPY.skills} description={COPY.skillsHint}>
          <div className="max-w-3xl space-y-5">
            <SkillRatingsListInput label="Primary skills" required value={form.primary_skills} onChange={(value) => patch({ primary_skills: value })} skillOptions={editor.primarySkills} allowCustomSkills />
            <SkillRatingsListInput label="Secondary skills" required value={form.secondary_skills} onChange={(value) => patch({ secondary_skills: value })} skillOptions={editor.secondarySkills} allowCustomSkills />
          </div>
        </FormSection>
        <FormSection title={COPY.experience} description={COPY.experienceHint}>
          <ExperienceFields editor={editor} />
        </FormSection>
        {editor.needsPriorDocs ? (
          <FormSection title={COPY.documents} description={COPY.documentsHint}>
            <div className={FIELDS}>
              <FileField label="Relieving letter" required={!stored.relievingLetter} accept=".pdf,image/*" currentFileName={stored.relievingLetter || undefined} onPick={(file) => editor.setFile("reliving_letter", file)} />
              <FileField label="Payslips of the last 3 months" required={!stored.salarySlips} accept=".pdf,image/*" currentFileName={stored.salarySlips || undefined} onPick={(file) => editor.setFile("salary_slips", file)} />
            </div>
          </FormSection>
        ) : null}
        <FormSection title={COPY.personal} description={COPY.personalHint}>
          <PersonalFields editor={editor} />
        </FormSection>
      </div>
      <FormActionBar className="rounded-b-lg sm:px-6" saveLabel={COPY.save} saving={saving} onCancel={editor.close} onSave={editor.save} />
    </section>
  );
}
