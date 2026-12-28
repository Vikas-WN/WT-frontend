"use client";

import { Info } from "lucide-react";
import { CheckboxField } from "@/components/dashboard/leave/CheckboxField";
import { DateField } from "@/components/dashboard/leave/DateField";
import { LeaveManagerSelector } from "@/components/dashboard/leave/LeaveManagerSelector";
import { INFO_BANNER_CLASS } from "@/components/dashboard/ui/uiLayout";
import { Button } from "@/components/ui/button";
import { RequiredHint, RequiredMark } from "@/components/ui/required-mark";
import { Textarea } from "@/components/ui/textarea";
import { WFH_COPY as COPY } from "@/constants/wfhRequest";
import type { LeaveRequestFormState } from "@/types/leaveRequestForm";

interface WfhApplyFormProps {
  form: LeaveRequestFormState;
  onFormChange: (updater: (prev: LeaveRequestFormState) => LeaveRequestFormState) => void;
  managerEmails: string[];
  onManagerEmailsChange: (emails: string[]) => void;
  editing: boolean;
  busy: boolean;
  projectsLoading: boolean;
  requiresClientApproval: boolean;
  routesToHr: boolean;
  onSubmit: () => void;
  onCancelEdit: () => void;
}

function submitLabel(busy: boolean, editing: boolean): string {
  if (busy) return editing ? COPY.saving : COPY.submitting;
  return editing ? COPY.saveChanges : COPY.submit;
}

/** One day at home: when, who decides, and why. */
export function WfhApplyForm({ form, onFormChange, managerEmails, onManagerEmailsChange, editing, busy, projectsLoading, requiresClientApproval, routesToHr, onSubmit, onCancelEdit }: WfhApplyFormProps) {
  return (
    <div className="space-y-4">
      <div className="grid items-start gap-x-4 gap-y-2 sm:grid-cols-2">
        <div className="space-y-1">
          <DateField id="wfh-date" label={COPY.date} required value={form.request_from_date} disabled={busy} onChange={(next) => onFormChange((prev) => ({ ...prev, request_from_date: next, request_to_date: next }))} />
          <p className="text-xs text-wt-text-muted">{COPY.dateHint}</p>
        </div>
        <div className="sm:pt-7">
          <CheckboxField id="wfh-half-day" label={COPY.halfDay} checked={form.is_half_day} disabled={busy} onChange={(checked) => onFormChange((prev) => ({ ...prev, is_half_day: checked, request_to_date: prev.request_from_date }))} />
        </div>
      </div>
      {requiresClientApproval ? (
        <CheckboxField id="wfh-client-approval" label={COPY.clientApproval} hint={COPY.clientApprovalHint} checked={form.client_approval} onChange={(checked) => onFormChange((prev) => ({ ...prev, client_approval: checked }))} />
      ) : null}
      {routesToHr ? (
        <p className={INFO_BANNER_CLASS}><Info className="mr-2 inline size-4 align-text-bottom text-wt-info" aria-hidden />{COPY.talentPoolNotice}</p>
      ) : (
        <LeaveManagerSelector id="wfh-managers" label={COPY.managersLabel} required selectedEmails={managerEmails} onChange={onManagerEmailsChange} disabled={busy || projectsLoading} />
      )}
      <div className="space-y-1.5">
        <label htmlFor="wfh-comments" className="block text-sm font-medium text-wt-text">{COPY.commentsLabel} <RequiredMark /></label>
        <Textarea id="wfh-comments" rows={3} required value={form.comments} placeholder={COPY.commentsPlaceholder} onChange={(event) => onFormChange((prev) => ({ ...prev, comments: event.target.value }))} />
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-wt-border pt-4">
        <RequiredHint className="mr-auto" />
        {editing ? <Button variant="ghost" type="button" onClick={onCancelEdit} disabled={busy}>{COPY.cancelEdit}</Button> : null}
        <Button variant="brand" type="button" disabled={busy || projectsLoading} onClick={onSubmit}>{submitLabel(busy, editing)}</Button>
      </div>
    </div>
  );
}
