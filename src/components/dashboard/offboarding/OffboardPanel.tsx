"use client";

import { DatePickerField, DropdownSelectField, TextAreaField } from "@/components/dashboard/ui/forms";
import { FormGridSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { OFFBOARDING_COPY as COPY } from "@/constants/offboarding";
import type { OffboardingForm } from "@/hooks/offboarding/useOffboardingForm";
import { EXIT_TYPE_OPTIONS, type ExitType } from "@/utils/offboardingFormState";

const CHOOSABLE_EXIT_TYPES = EXIT_TYPE_OPTIONS.filter(({ value }) => value !== "CONTRACTUAL");

/** The dates and the kind of exit, which depend on the person's user type. */
function ExitFields({ offboard }: { offboard: OffboardingForm }) {
  const { form, patch, isIntern, isConsultant, submitting, setResignation, setLastDay } = offboard;
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {isIntern || isConsultant ? null : <DatePickerField label="Resignation date" required value={form.resignation_date} onChange={setResignation} disabled={submitting} />}
        <DatePickerField label="Last working day" required value={form.last_working_day} onChange={setLastDay} disabled={submitting} />
      </div>
      {isConsultant ? null : (
        <DropdownSelectField label="Exit type" required placeholder="Select exit type" value={form.exit_type} options={CHOOSABLE_EXIT_TYPES} onChange={(value) => patch({ exit_type: value as "" | ExitType })} disabled={submitting} />
      )}
    </>
  );
}

/** HR offboards one person, beside the list. */
export function OffboardPanel({ open, onClose, loading, offboard }: { open: boolean; onClose: () => void; loading: boolean; offboard: OffboardingForm }) {
  const { form, patch, options, chosen, notes, canSubmit, submitting } = offboard;
  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title={COPY.formTitle}
      description={COPY.formHint}
      footer={
        <>
          <Button type="button" disabled={!canSubmit || submitting || loading} onClick={offboard.submit}>{submitting ? COPY.submitting : COPY.submit}</Button>
          <Button type="button" variant="outline" disabled={submitting} onClick={onClose}>{COPY.cancel}</Button>
        </>
      }
    >
      {loading ? (
        <FormGridSkeleton fields={6} />
      ) : (
        <div className="space-y-4">
          <DropdownSelectField label="Employee" required disabled={submitting} placeholder={options.length ? "Select employee" : COPY.noCandidates} value={form.emp_id} onChange={offboard.chooseEmployee} options={options} />
          {chosen ? <ExitFields offboard={offboard} /> : null}
          {notes.map((note) => <p key={note} role="status" className="text-sm text-wt-text-muted">{note}</p>)}
          <TextAreaField label={COPY.details} required rows={4} value={form.reason} onChange={(reason) => patch({ reason })} placeholder={COPY.detailsHint} />
          <TextAreaField label={COPY.skill} required rows={3} value={form.critical_skill} onChange={(value) => patch({ critical_skill: value })} placeholder={COPY.skillHint} />
          <Label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-normal">
            <Checkbox checked={form.is_regretted} disabled={submitting} onCheckedChange={(checked) => patch({ is_regretted: Boolean(checked) })} />
            {COPY.regretted}
          </Label>
        </div>
      )}
    </SidePanel>
  );
}
