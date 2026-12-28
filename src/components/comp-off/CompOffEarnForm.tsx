"use client";

import { ProjectSelectField } from "@/components/comp-off/ProjectSelectField";
import { DateField } from "@/components/dashboard/leave/DateField";
import { LeaveAdditionalRecipientsSelector } from "@/components/dashboard/leave/LeaveAdditionalRecipientsSelector";
import { LeaveManagerSelector } from "@/components/dashboard/leave/LeaveManagerSelector";
import { Button } from "@/components/ui/button";
import { RequiredHint, RequiredMark } from "@/components/ui/required-mark";
import { Textarea } from "@/components/ui/textarea";
import { COMP_OFF_EARN_COPY as COPY } from "@/constants/compOffEarn";
import type { CompOffEarn } from "@/hooks/comp-off/useCompOffEarn";
import { formatApiDate } from "@/utils/apiDate";
import { type EarnForm, earnFormComplete } from "@/utils/compOffEarn";

/** `onAddProject` only for HR: it goes to the Projects page. Everyone else picks from their own projects. */
type CompOffEarnFormProps = { earn: CompOffEarn; disabled: boolean; onAddProject?: () => void };

/** One claim: the project, the day worked, who confirms it, and what was done. */
export function CompOffEarnForm({ earn, disabled, onAddProject }: CompOffEarnFormProps) {
  const { form, setForm, editingId } = earn;
  const change = (part: Partial<EarnForm>) => setForm((prev) => ({ ...prev, ...part }));
  const submitLabel = earn.busy ? (editingId ? COPY.saving : COPY.submitting) : editingId ? COPY.save : COPY.submit;
  const choosePrimary = (emails: string[]) => {
    const primary = new Set(emails.map((email) => email.trim().toLowerCase()));
    setForm((prev) => ({ ...prev, primaryManagers: emails, secondaryManagers: prev.secondaryManagers.filter((email) => !primary.has(email.trim().toLowerCase())) }));
  };
  return (
    <div className="space-y-4">
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <ProjectSelectField
          label={COPY.project} required value={form.projectCode} options={earn.projects} disabled={disabled} selectOnAdd={false}
          placeholder={onAddProject ? COPY.projectPlaceholderHr : COPY.projectPlaceholder}
          onAddProject={onAddProject} addProjectLabel={onAddProject ? COPY.addProject : undefined}
          onChange={(projectCode) => change({ projectCode })}
        />
        <DateField id="comp-off-worked-date" label={COPY.worked} required value={form.workedDate} max={formatApiDate(new Date())} disabled={disabled} onChange={(workedDate) => change({ workedDate })} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <LeaveManagerSelector id="comp-off-primary-managers" required selectedEmails={form.primaryManagers} onChange={choosePrimary} disabled={disabled} />
        <LeaveAdditionalRecipientsSelector id="comp-off-secondary-managers" selectedEmails={form.secondaryManagers} excludedEmails={form.primaryManagers} onChange={(secondaryManagers) => change({ secondaryManagers })} disabled={disabled} />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="comp-off-comments" className="block text-sm font-medium text-wt-text">{COPY.comments} <RequiredMark /></label>
        <Textarea id="comp-off-comments" rows={3} required value={form.comments} onChange={(event) => change({ comments: event.target.value })} />
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-wt-border pt-4">
        <RequiredHint className="mr-auto" />
        {editingId ? <Button type="button" variant="ghost" disabled={disabled} onClick={earn.reset}>{COPY.cancelEdit}</Button> : null}
        <Button type="button" variant="brand" disabled={disabled || !earnFormComplete(form)} onClick={earn.submit}>{submitLabel}</Button>
      </div>
    </div>
  );
}
