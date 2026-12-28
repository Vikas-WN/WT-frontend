"use client";

import { DetailList } from "@/components/dashboard/ui/DetailList";
import { FormActionBar } from "@/components/dashboard/ui/FormActionBar";
import { FormSection } from "@/components/dashboard/ui/FormSection";
import { SkillRatingsListInput } from "@/components/dashboard/ui/SkillRatingsListInput";
import { EditContactFields } from "@/components/employee-directory/record/EditContactFields";
import { EditRoleFields } from "@/components/employee-directory/record/EditRoleFields";
import { EditStatusFields, EditWorkFields } from "@/components/employee-directory/record/EditWorkFields";
import { RECORD_EDIT_COPY as COPY } from "@/constants/employeeRecord";
import type { EmployeeProfileEditor } from "@/hooks/employee-directory/useEmployeeProfileEditor";

const FIELDS = "grid max-w-3xl gap-x-4 gap-y-4 sm:grid-cols-2";

/** HR's edit form for one record. `ownRecord` locks what HR sets, since nobody changes that for themselves. */
export function RecordEditForm({ editor, statusOnly, ownRecord, canCreateDesignation }: { editor: EmployeeProfileEditor; statusOnly: boolean; ownRecord: boolean; canCreateDesignation: boolean }) {
  const { form, patch, saving } = editor;
  if (!form) return null;

  const skills = (key: "primary_skills" | "secondary_skills", label: string) => (
    <SkillRatingsListInput label={label} value={form[key]} onChange={(value) => patch({ [key]: value })} skillOptions={editor.skillOptions} allowCustomSkills disabled={saving} showWebknotRating />
  );

  return (
    <div className="wt-content-panel">
      <div className="wt-form-split px-4 py-5 sm:px-6">
        {statusOnly ? (
          <FormSection title={COPY.statusOnly} description={ownRecord ? COPY.statusOnlyOwn : COPY.statusOnlyHint}>
            <div className={FIELDS}><EditStatusFields editor={editor} locked={ownRecord} /></div>
          </FormSection>
        ) : (
          <>
            <FormSection title={COPY.contact} description={COPY.contactHint}>
              <div className={FIELDS}><EditContactFields editor={editor} locked={ownRecord} /></div>
            </FormSection>
            <FormSection title={COPY.role} description={ownRecord ? COPY.locked : COPY.roleHint}>
              <div className={FIELDS}><EditRoleFields editor={editor} locked={ownRecord} canCreateDesignation={canCreateDesignation} /></div>
            </FormSection>
            <FormSection title={COPY.work} description={ownRecord ? COPY.locked : COPY.workHint}>
              <div className={FIELDS}>
                <EditStatusFields editor={editor} locked={ownRecord} />
                <EditWorkFields editor={editor} locked={ownRecord} />
              </div>
            </FormSection>
            <FormSection title={COPY.skills} description={COPY.skillsHint}>
              <div className="max-w-3xl space-y-5">
                {skills("primary_skills", "Primary skills")}
                {skills("secondary_skills", "Secondary skills")}
              </div>
            </FormSection>
            <FormSection title={COPY.personal} description={COPY.personalHint}>
              <DetailList
                className="max-w-3xl"
                items={[
                  { label: "Gender", value: form.gender },
                  { label: "Marital status", value: form.marital_status },
                  { label: "Blood group", value: form.blood_group },
                  { label: "Emergency contact name", value: form.emergency_contact_name },
                  { label: "Emergency contact number", value: form.emergency_contact_number },
                  { label: "Current address", value: form.local_address, wide: true },
                  { label: "Permanent address", value: form.permanent_address, wide: true },
                ]}
              />
            </FormSection>
          </>
        )}
      </div>
      <FormActionBar
        className="rounded-b-lg sm:px-6"
        hint={ownRecord ? COPY.saveHintOwn : statusOnly ? COPY.saveHintStatus : COPY.saveHint}
        saving={saving}
        onCancel={editor.close}
        onSave={editor.save}
      />
    </div>
  );
}
