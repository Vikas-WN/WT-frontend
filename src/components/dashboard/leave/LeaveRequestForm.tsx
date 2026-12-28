"use client";

import { CheckboxField } from "@/components/dashboard/leave/CheckboxField";
import { LeaveAdditionalRecipientsSelector } from "@/components/dashboard/leave/LeaveAdditionalRecipientsSelector";
import { LeaveAttachmentField } from "@/components/dashboard/leave/LeaveAttachmentField";
import { LeaveDatesFields } from "@/components/dashboard/leave/LeaveDatesFields";
import { LeaveImpactNotice } from "@/components/dashboard/leave/LeaveImpactNotice";
import { LeaveManagerSelector } from "@/components/dashboard/leave/LeaveManagerSelector";
import { RequestDays } from "@/components/dashboard/leave/RequestDays";
import { SearchableSelectCombobox } from "@/components/dashboard/ui/SearchableSelectCombobox";
import { Button } from "@/components/ui/button";
import { RequiredHint, RequiredMark } from "@/components/ui/required-mark";
import { Textarea } from "@/components/ui/textarea";
import { LEAVE_PAGE_COPY } from "@/constants/leavePage";
import type { useLeavePlan } from "@/hooks/leave/useLeavePlan";
import type { LeaveFormModel } from "@/hooks/leave/useLeaveRequestForm";

const COPY = LEAVE_PAGE_COPY.form;
const LABEL_CLASS = "block text-sm font-medium text-wt-text";

type LeaveRequestFormProps = { model: LeaveFormModel; plan: ReturnType<typeof useLeavePlan>; busy: boolean; onViewCredits: () => void };

/** One request, top to bottom: the kind of leave, the days, who decides, and why. */
export function LeaveRequestForm({ model, plan, busy, onViewCredits }: LeaveRequestFormProps) {
  const { values, setValues, type, editingId, primaryManagers, secondaryManagers } = model;
  const isLeaveOrOptional = type === "LEAVE" || type === "OPTIONAL";
  const isCompOff = type === "COMP_OFF";
  const typeValue = model.typeOptions.find((option) => option.value === values.request_type)?.value ?? (isLeaveOrOptional || isCompOff ? values.request_type : "LEAVE");
  const submitLabel = busy ? (editingId ? COPY.saving : COPY.submitting) : editingId ? COPY.save : COPY.submit;

  const choosePrimary = (emails: string[]) => {
    model.setPrimaryManagers(emails);
    // Nobody is asked twice: a primary manager is not also a secondary one.
    const primary = new Set(emails.map((email) => email.trim().toLowerCase()));
    model.setSecondaryManagers(secondaryManagers.filter((email) => !primary.has(email.trim().toLowerCase())));
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="leave-request-type" className={LABEL_CLASS}>{COPY.type} <RequiredMark /></label>
        <SearchableSelectCombobox id="leave-request-type" aria-label={COPY.type} value={typeValue} options={model.typeOptions} placeholder={COPY.typePlaceholder} disabled={busy} showChevron onChange={(next) => setValues({ ...values, request_type: String(next ?? "") || "LEAVE" })} />
        {COPY.typeHint[type] ? <p className="text-xs text-wt-text-muted">{COPY.typeHint[type]}</p> : null}
        {isCompOff ? <Button type="button" variant="outline" size="sm" onClick={onViewCredits}>{COPY.credits}</Button> : null}
      </div>

      <LeaveDatesFields values={values} onChange={setValues} disabled={busy} allowHalfDay={type === "LEAVE"} allowHalfEdges={isLeaveOrOptional} />
      <RequestDays strip={plan.strip} />
      <LeaveImpactNotice
        fromDate={values.request_from_date}
        toDate={values.is_half_day ? values.request_from_date : values.request_to_date}
        isHalfDay={values.is_half_day}
        halfDayFirst={isLeaveOrOptional && Boolean(values.half_day_first)}
        halfDayLast={isLeaveOrOptional && Boolean(values.half_day_last)}
        enabled={isLeaveOrOptional && !editingId}
      />
      {model.requiresClientApproval && isLeaveOrOptional ? (
        <CheckboxField id="client-approval" label={COPY.clientApproval} hint={COPY.clientApprovalHint} checked={values.client_approval} onChange={(checked) => setValues({ ...values, client_approval: checked })} />
      ) : null}
      {model.attachmentRequired ? <LeaveAttachmentField file={model.attachment} storedUrl={values.reference_file_url} disabled={busy} onChange={model.setAttachment} /> : null}

      {isLeaveOrOptional || isCompOff ? (
        <div className="space-y-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <LeaveManagerSelector id="leave-primary-managers" label={COPY.primary} required selectedEmails={primaryManagers} onChange={choosePrimary} disabled={busy} />
            <LeaveAdditionalRecipientsSelector id="leave-secondary-managers" selectedEmails={secondaryManagers} onChange={model.setSecondaryManagers} excludedEmails={primaryManagers} disabled={busy} />
          </div>
          {isLeaveOrOptional ? <p className="text-xs text-wt-text-muted">{COPY.hrNote}</p> : null}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label htmlFor="leave-comments" className={LABEL_CLASS}>{COPY.comments} <RequiredMark /></label>
        <Textarea id="leave-comments" rows={3} required value={values.comments} placeholder={COPY.commentsPlaceholder} onChange={(event) => setValues({ ...values, comments: event.target.value })} />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-wt-border pt-4">
        <RequiredHint className="mr-auto" />
        {editingId ? <Button variant="ghost" type="button" disabled={busy} onClick={model.reset}>{COPY.cancelEdit}</Button> : null}
        <Button variant="brand" type="button" disabled={busy} onClick={model.submit}>{submitLabel}</Button>
      </div>
    </div>
  );
}
