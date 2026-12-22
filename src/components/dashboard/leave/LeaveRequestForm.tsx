"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { SearchableSelectCombobox } from "@/components/dashboard/ui/SearchableSelectCombobox";
import { Textarea } from "@/components/ui/textarea";
import { LeaveManagerSelector } from "./LeaveManagerSelector";
import { LeaveAdditionalRecipientsSelector } from "./LeaveAdditionalRecipientsSelector";
import { LeaveImpactNotice } from "./LeaveImpactNotice";
import { LeaveDayStrip } from "./request-motion/LeaveDayStrip";
import { useLeavePlan } from "@/hooks/leave/useLeavePlan";
import { DatePicker } from "@/components/ui/date-picker";
import { normalizeUserRequestType } from "@/utils/actionToast";
import { useMemo, useRef } from "react";
import { Eye, Info, Paperclip, X } from "lucide-react";
import { documentHref } from "@/utils/documentLinks";
import {
  LEAVE_ATTACHMENT_ACCEPT,
  LEAVE_ATTACHMENT_COPY,
  leaveAttachmentFileProblem,
} from "@/utils/leaveAttachmentRules";
import { showErrorToast } from "@/lib/toast";
import { LEAVE_HALF_DAY_COPY } from "@/constants/leaveHalfDay";

interface LeaveRequestFormValues {
  request_from_date: string;
  request_to_date: string;
  request_type: string;
  comments: string;
  is_half_day: boolean;
  half_day_first?: boolean;
  half_day_last?: boolean;
  client_approval: boolean;
  reference_file_url?: string | null;
}

export function LeaveRequestForm({
  values,
  onChange,
  selectedManagerEmails,
  onManagerEmailsChange,
  selectedAdditionalEmails,
  onAdditionalEmailsChange,
  editingLeaveRequestId,
  requiresClientApproval,
  routesToHr = false,
  actionLoading,
  leaveRequestTypeOptions,
  onSubmit,
  onCancelEdit,
  onViewCompOffCredits,
  attachmentRequired = false,
  attachmentFile = null,
  onAttachmentFileChange,
}: {
  values: LeaveRequestFormValues;
  onChange: (values: LeaveRequestFormValues) => void;
  selectedManagerEmails: string[];
  onManagerEmailsChange: (emails: string[]) => void;
  selectedAdditionalEmails: string[];
  onAdditionalEmailsChange: (emails: string[]) => void;
  editingLeaveRequestId: string;
  requiresClientApproval: boolean;
  /** Talent-pool / bench / no client allocation — managers not required; BE routes to HR. */
  routesToHr?: boolean;
  actionLoading: boolean;
  leaveRequestTypeOptions: (string | { value: string; label: string })[];
  onSubmit: () => void;
  onCancelEdit: () => void;
  onViewCompOffCredits?: () => void;
  /** On-site employee applying for leave: the client's approval email is mandatory. */
  attachmentRequired?: boolean;
  /** A newly chosen file (uploaded on submit). */
  attachmentFile?: File | null;
  onAttachmentFileChange?: (file: File | null) => void;
}) {
  const plan = useLeavePlan(values, Boolean(editingLeaveRequestId));
  const fileInputRef = useRef<HTMLInputElement>(null);
  const existingAttachmentHref = documentHref(values.reference_file_url);
  const pickAttachment = (file: File | undefined) => {
    if (!file) return;
    const problem = leaveAttachmentFileProblem(file);
    if (problem) {
      showErrorToast(problem);
      return;
    }
    onAttachmentFileChange?.(file);
  };
  const normalizedType = normalizeUserRequestType(values.request_type);
  const isLeaveType = normalizedType === "LEAVE";
  const isLeaveOrOptional = normalizedType === "LEAVE" || normalizedType === "OPTIONAL";
  const isCompOff = normalizedType === "COMP_OFF";
  // Primary + secondary manager pickers: leave and optional leave always go to the managers the employee picks
  // (allocation never reroutes them); comp-off keeps its own talent-pool rule.
  const showManagerSelectors = isLeaveOrOptional || (isCompOff && !routesToHr);

  const selectItems = useMemo(() => {
    return leaveRequestTypeOptions.map((opt) =>
      typeof opt === "string"
        ? { value: opt, label: opt }
        : { value: opt.value, label: opt.label }
    );
  }, [leaveRequestTypeOptions]);

  const requestTypeValue = useMemo(() => {
    const match = selectItems.find((item) => item.value === values.request_type);
    return match?.value ?? (isLeaveOrOptional || isCompOff ? values.request_type : "LEAVE");
  }, [selectItems, values.request_type, isLeaveOrOptional, isCompOff]);

  return (
    <div className="space-y-6">
      {/* The page already titles this card ("New request" / "Edit request"), so the fields sit directly in it. */}
      <div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field className="sm:col-span-2">
            <FieldLabel>
              Leave type
              <span className="text-destructive" aria-hidden>
                *
              </span>
              <span
                title="Leave — Deducts from your primary/secondary leave balance.&#10;Optional Leave — Deducts from your primary/secondary leave balance (mutually exclusive with paired holiday).&#10;Comp Off — Deducts from your approved Comp Off credit balance."
                className="inline-flex align-middle ml-1 cursor-help"
              >
                <Info className="size-3.5 text-muted-foreground/60" />
              </span>
            </FieldLabel>
            <SearchableSelectCombobox
              value={requestTypeValue}
              onChange={(next) => {
                const value = String(next ?? "LEAVE");
                onChange({ ...values, request_type: value || "LEAVE" });
              }}
              options={selectItems}
              placeholder="Search request type…"
              disabled={actionLoading}
              aria-label="Request type"
              showChevron
              id="leave-request-type"
            />
          </Field>

          <DatePicker
            label="From"
            required
            value={values.request_from_date}
            disabled={actionLoading}
            onChange={(v) =>
              onChange({
                ...values,
                request_from_date: v,
                request_to_date: values.is_half_day ? v : values.request_to_date,
                ...(v === values.request_to_date || values.is_half_day ? { half_day_first: false, half_day_last: false } : {}),
              })
            }
            id="leave-from-date"
          />

          <DatePicker
            label="To"
            required
            value={values.is_half_day ? values.request_from_date : values.request_to_date}
            disabled={actionLoading || values.is_half_day}
            onChange={(v) => {
              if (values.is_half_day) return;
              // A single day uses the "Half-day leave" box instead, so edge flags only live on longer leaves.
              onChange({
                ...values,
                request_to_date: v,
                ...(v === values.request_from_date ? { half_day_first: false, half_day_last: false } : {}),
              });
            }}
            id="leave-to-date"
          />
        </div>

        {isLeaveType ? (
          <div className="flex items-center gap-2 mt-5">
            <Checkbox
              id="half-day"
              className="cursor-pointer"
              checked={values.is_half_day}
              onCheckedChange={(checked) =>
                onChange({
                  ...values,
                  is_half_day: !!checked,
                  request_to_date: checked ? values.request_from_date : values.request_to_date,
                  ...(checked ? { half_day_first: false, half_day_last: false } : {}),
                })
              }
            />
            <label
              htmlFor="half-day"
              className="text-sm text-muted-foreground cursor-pointer select-none"
            >
              Half-day leave
            </label>
          </div>
        ) : null}
        {isLeaveOrOptional && !values.is_half_day && values.request_from_date !== values.request_to_date ? (
          <fieldset className="mt-4 space-y-2" aria-describedby="half-edge-hint">
            <legend className="text-sm font-medium text-wt-text">{LEAVE_HALF_DAY_COPY.group}</legend>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="half-day-first"
                  className="cursor-pointer"
                  checked={Boolean(values.half_day_first)}
                  disabled={actionLoading}
                  onCheckedChange={(checked) => onChange({ ...values, half_day_first: !!checked })}
                />
                <label htmlFor="half-day-first" className="text-sm text-muted-foreground cursor-pointer select-none">
                  {LEAVE_HALF_DAY_COPY.first}
                </label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="half-day-last"
                  className="cursor-pointer"
                  checked={Boolean(values.half_day_last)}
                  disabled={actionLoading}
                  onCheckedChange={(checked) => onChange({ ...values, half_day_last: !!checked })}
                />
                <label htmlFor="half-day-last" className="text-sm text-muted-foreground cursor-pointer select-none">
                  {LEAVE_HALF_DAY_COPY.last}
                </label>
              </div>
            </div>
            <p id="half-edge-hint" className="text-xs text-wt-text-muted">
              {LEAVE_HALF_DAY_COPY.hint}
            </p>
          </fieldset>
        ) : null}
        <LeaveDayStrip {...plan} />
        <LeaveImpactNotice
          fromDate={values.request_from_date}
          toDate={values.is_half_day ? values.request_from_date : values.request_to_date}
          isHalfDay={values.is_half_day}
          halfDayFirst={isLeaveOrOptional && Boolean(values.half_day_first)}
          halfDayLast={isLeaveOrOptional && Boolean(values.half_day_last)}
          enabled={isLeaveOrOptional && !editingLeaveRequestId}
        />
        {isCompOff ? (
          <div className="mt-5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2 cursor-pointer"
              onClick={onViewCompOffCredits}
            >
              <Eye className="size-4" />
              View my Comp Off credits
            </Button>
          </div>
        ) : null}

        {requiresClientApproval && isLeaveType ? (
          <div className="flex items-start gap-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/20 px-4 py-3 mt-5">
            <Checkbox
              id="client-approval"
              className="mt-0.5 cursor-pointer"
              checked={values.client_approval}
              onCheckedChange={(checked) =>
                onChange({ ...values, client_approval: !!checked })
              }
            />
            <label
              htmlFor="client-approval"
              className="text-sm text-amber-800 dark:text-amber-200 cursor-pointer select-none leading-relaxed"
            >
              I confirm client approval for this request (required on active client/staffing
              projects).
            </label>
          </div>
        ) : null}
      </div>

      <div className="space-y-5 border-t border-wt-border pt-6">
        {isLeaveOrOptional ? (
          <p className="rounded-lg border border-wt-border/70 bg-wt-surface-2/40 px-3 py-2 text-xs leading-relaxed text-wt-text-muted">
            Pick any managers below. HR (hr@webknot.in) is always kept informed of every leave request.
          </p>
        ) : null}
        {showManagerSelectors ? (
          <div className="space-y-4"><p className="text-sm font-semibold text-wt-text">Who needs to know</p><div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5 min-w-0">
              <LeaveManagerSelector
                label="Primary managers"
                required
                selectedEmails={selectedManagerEmails}
                onChange={(emails) => {
                  onManagerEmailsChange(emails);
                  const primarySet = new Set(emails.map((email) => email.trim().toLowerCase()));
                  onAdditionalEmailsChange(
                    selectedAdditionalEmails.filter(
                      (email) => !primarySet.has(email.trim().toLowerCase())
                    )
                  );
                }}
                disabled={actionLoading}
                id="leave-primary-managers"
              />
            </div>
            <div className="flex flex-col gap-1.5 min-w-0">
              <LeaveAdditionalRecipientsSelector
                selectedEmails={selectedAdditionalEmails}
                onChange={onAdditionalEmailsChange}
                excludedEmails={selectedManagerEmails}
                disabled={actionLoading}
                id="leave-secondary-managers"
              />
            </div>
          </div></div>
        ) : null}

        <Field>
          <FieldLabel htmlFor="leave-comments">
            Comments
            <span className="text-destructive" aria-hidden>
              *
            </span>
          </FieldLabel>
          <Textarea
            placeholder="Add the context your approver needs."
            value={values.comments}
            onChange={(e) => onChange({ ...values, comments: e.target.value })}
            className="min-h-[120px] resize-y bg-background"
            id="leave-comments"
          />
        </Field>

        {attachmentRequired ? (
          <Field>
            <FieldLabel htmlFor="leave-client-approval-email">
              {LEAVE_ATTACHMENT_COPY.label}
              <span className="text-destructive" aria-hidden>
                *
              </span>
            </FieldLabel>
            <p className="text-xs leading-relaxed text-wt-text-muted">{LEAVE_ATTACHMENT_COPY.hint}</p>
            <input
              ref={fileInputRef}
              id="leave-client-approval-email"
              type="file"
              accept={LEAVE_ATTACHMENT_ACCEPT}
              className="sr-only"
              onChange={(e) => {
                pickAttachment(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-lg border border-dashed border-wt-border bg-wt-surface-2/40 px-3 py-2.5">
              <Paperclip className="size-4 shrink-0 text-wt-text-muted" aria-hidden />
              {attachmentFile ? (
                <span className="min-w-0 flex-1 truncate text-sm text-wt-text" title={attachmentFile.name}>
                  {attachmentFile.name}
                </span>
              ) : existingAttachmentHref ? (
                <a
                  href={existingAttachmentHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 flex-1 truncate text-sm font-medium text-[var(--wt-brand)] hover:underline"
                >
                  {LEAVE_ATTACHMENT_COPY.attached} · {LEAVE_ATTACHMENT_COPY.view}
                </a>
              ) : (
                <span className="min-w-0 flex-1 text-sm text-wt-text-muted">No file chosen</span>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={actionLoading}
                onClick={() => fileInputRef.current?.click()}
              >
                {attachmentFile || existingAttachmentHref ? LEAVE_ATTACHMENT_COPY.replace : LEAVE_ATTACHMENT_COPY.choose}
              </Button>
              {attachmentFile ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={LEAVE_ATTACHMENT_COPY.remove}
                  title={LEAVE_ATTACHMENT_COPY.remove}
                  disabled={actionLoading}
                  onClick={() => onAttachmentFileChange?.(null)}
                >
                  <X className="size-4" />
                </Button>
              ) : null}
            </div>
          </Field>
        ) : null}

        <div className="flex justify-end pt-4 border-t border-border/40 mt-6">
          <div className="flex items-center gap-3">
            <Button
              variant="brand"
              type="button"
              className="w-full sm:w-auto px-6 h-10 font-medium"
              data-request-send
              onClick={onSubmit}
              disabled={actionLoading}
            >
              {actionLoading
                ? editingLeaveRequestId
                  ? "Saving…"
                  : "Submitting…"
                : editingLeaveRequestId
                  ? "Save Changes"
                  : "Submit request"}
            </Button>
            {editingLeaveRequestId ? (
              <Button
                variant="ghost"
                type="button"
                className="w-full sm:w-auto px-6 h-10 font-medium"
                onClick={onCancelEdit}
                disabled={actionLoading}
              >
                Cancel Edit
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
