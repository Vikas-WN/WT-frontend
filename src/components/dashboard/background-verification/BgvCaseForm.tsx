"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { useDashboardAction } from "@/components/dashboard/shared/useDashboardAction";
import { DetailList } from "@/components/dashboard/ui/DetailList";
import { InputField, SelectField } from "@/components/dashboard/ui/forms";
import { Button } from "@/components/ui/button";
import { BGV_CASE_COPY as COPY, BGV_CASE_KEYS, BGV_CONSENT_OPTIONS, BGV_ONBOARDING_OPTIONS, BGV_REQUIRED } from "@/constants/backgroundVerification";
import { BGV_EMPLOYMENT, BGV_OVERALL, BGV_REFERENCE, REPORT_QUERY_KEYS } from "@/constants/reports";
import { hrmsService } from "@/services/hrms.service";
import { toBgvForm, toBgvPayload, type BgvFormState, type BgvPerson } from "@/utils/bgvFormState";

/** Keeps a stored value that is not one of the usual choices visible, so nobody saves a value they can't see. */
const choices = (known: readonly string[], stored: string) => (stored && !known.includes(stored) ? [...known, stored] : [...known]);

/** One person's checks. Who they are is shown, not asked: the server takes it from their employee record. */
export function BgvCaseForm({ person, record, onSaved }: { person: BgvPerson; record: Record<string, unknown> | null; onSaved: () => void }) {
  const queryClient = useQueryClient();
  const { actionLoading, runAction } = useDashboardAction();
  // What was stored when the case was opened, and the checks as HR is filling them in.
  const [initial] = useState<BgvFormState>(() => toBgvForm(record, person.email));
  const [form, setForm] = useState<BgvFormState>(initial);
  const bind = (key: keyof BgvFormState) => ({ value: form[key], onChange: (value: string) => setForm((prev) => ({ ...prev, [key]: value })), disabled: actionLoading });

  const save = async () => {
    const saved = await runAction(COPY.action, async () => {
      const missing = BGV_REQUIRED.find(([key]) => !form[key]);
      if (missing) throw new Error(missing[1]);
      await hrmsService.upsertBgvRecord(person.emp_id, toBgvPayload(form));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: BGV_CASE_KEYS.record(person.emp_id) }),
        queryClient.invalidateQueries({ queryKey: REPORT_QUERY_KEYS.bgv }),
      ]);
    });
    if (saved) onSaved();
  };

  return (
    <form noValidate className="space-y-5" onSubmit={(event) => { event.preventDefault(); void save(); }}>
      <DetailList
        columns={3}
        items={[
          { label: "Name", value: person.name },
          { label: "Role", value: person.role },
          { label: "Level", value: person.level },
        ]}
      />
      {record ? null : <p role="status" className="text-sm text-wt-text-muted">{COPY.noRecord}</p>}
      <div className="grid gap-4 border-t border-wt-border pt-5 md:grid-cols-2">
        <SelectField label="Consent form signed" required placeholder="Select consent status" options={[...BGV_CONSENT_OPTIONS]} {...bind("consent_form_signed")} />
        <InputField label="Identity" {...bind("identity")} />
        <SelectField label="Employment" required placeholder="Select employment status" options={choices(BGV_EMPLOYMENT, initial.employment)} {...bind("employment")} />
        <SelectField label="Reference" required placeholder="Select reference status" options={choices(BGV_REFERENCE, initial.reference)} {...bind("reference")} />
        <InputField label="Email" {...bind("mail_id")} />
        <SelectField label="Onboarding form" required placeholder="Select onboarding form status" options={choices(BGV_ONBOARDING_OPTIONS, initial.onboarding_form)} {...bind("onboarding_form")} />
        <SelectField label="Overall status" required placeholder="Select overall status" options={choices(BGV_OVERALL, initial.overall_status)} {...bind("overall_status")} />
        <InputField label="Remarks" {...bind("remarks")} />
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={actionLoading}>{actionLoading ? COPY.saving : COPY.save}</Button>
      </div>
    </form>
  );
}
