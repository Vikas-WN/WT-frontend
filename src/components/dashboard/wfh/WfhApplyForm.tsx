"use client";

import { RequiredHint } from "@/components/ui/required-mark";
import { CalendarPlus, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
import { TextAreaField } from "@/components/dashboard/ui/forms";
import { WfhWeekScene } from "@/components/dashboard/leave/request-motion/WfhWeekScene";
import { LeaveManagerSelector } from "@/components/dashboard/leave/LeaveManagerSelector";
import { WFH_COPY } from "@/constants/wfhRequest";
import { parseApiDate } from "@/utils/apiDate";
import type { LeaveRequestFormState } from "@/types/leaveRequestForm";

/** A soft section inside the page's card: hairline border on a faint tint, no shadow (Calm & airy). */
const SECTION = "rounded-xl border border-wt-border bg-wt-surface-2/50 p-5 sm:p-6";

/** "Wed, 2 Dec 2026" for the summary line, or null while the date is incomplete. */
function readableDay(apiDate: string): string | null {
  const date = parseApiDate(apiDate);
  return date ? date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : null;
}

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
  onOpenException: () => void;
  onSubmit: () => void;
  onCancelEdit: () => void;
}

function submitLabel(busy: boolean, editing: boolean): string {
  if (busy) return editing ? WFH_COPY.saving : WFH_COPY.submitting;
  return editing ? WFH_COPY.saveChanges : WFH_COPY.submit;
}

export function WfhApplyForm({
  form,
  onFormChange,
  managerEmails,
  onManagerEmailsChange,
  editing,
  busy,
  projectsLoading,
  requiresClientApproval,
  routesToHr,
  onOpenException,
  onSubmit,
  onCancelEdit,
}: WfhApplyFormProps) {
  const day = readableDay(form.request_from_date);
  return (
    <div className="space-y-5" data-request-form>
      <section className={SECTION} aria-labelledby="wfh-when">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <h3 id="wfh-when" className="text-sm font-semibold text-wt-text">
            {WFH_COPY.applyHeading}
          </h3>
          <button
            type="button"
            onClick={onOpenException}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--wt-brand)] hover:underline"
          >
            <CalendarPlus className="size-4" aria-hidden />
            {WFH_COPY.exceptionLink}
          </button>
        </div>

        <div className="grid max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
          <DatePicker
            label={WFH_COPY.fromDate}
            required
            value={form.request_from_date}
            onChange={(v) => onFormChange((p) => ({ ...p, request_from_date: v, request_to_date: v }))}
            disabled={busy}
          />
          <div>
            <DatePicker label={WFH_COPY.toDate} required value={form.request_from_date} onChange={() => undefined} disabled />
            <p className="mt-1.5 text-xs text-wt-text-faint">{WFH_COPY.toDateHint}</p>
          </div>
        </div>

        <label className="mt-4 flex w-fit cursor-pointer items-center gap-2 text-sm">
          <Checkbox
            className="cursor-pointer"
            checked={form.is_half_day}
            onCheckedChange={(checked) =>
              onFormChange((p) => ({ ...p, is_half_day: checked === true, request_to_date: p.request_from_date }))
            }
            disabled={busy}
          />
          <span className="text-wt-text-muted">{WFH_COPY.halfDay}</span>
        </label>

        <WfhWeekScene
          date={parseApiDate(form.request_from_date)}
          label={`${day} · ${form.is_half_day ? WFH_COPY.halfDayShort : WFH_COPY.fullDay}`}
          halfDay={form.is_half_day}
        />

        <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-wt-text-muted">
          <Info className="mt-0.5 size-3.5 shrink-0 text-wt-text-faint" aria-hidden />
          {WFH_COPY.weeklyLimitHint}
        </p>

        {requiresClientApproval ? (
          <Label className="mt-4 flex cursor-pointer items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm font-normal text-amber-900 dark:text-amber-200">
            <Checkbox
              className="mt-0.5 cursor-pointer"
              checked={form.client_approval}
              onCheckedChange={(checked) => onFormChange((p) => ({ ...p, client_approval: checked }))}
            />
            <span>{WFH_COPY.clientApproval}</span>
          </Label>
        ) : null}
      </section>

      <section className={SECTION} aria-labelledby="wfh-who">
        <h3 id="wfh-who" className="mb-5 text-sm font-semibold text-wt-text">
          {WFH_COPY.recipientsHeading}
        </h3>
        <div className="space-y-5">
          {routesToHr ? (
            <p className="flex items-start gap-2 rounded-lg border border-sky-500/25 bg-sky-500/8 px-3.5 py-2.5 text-sm text-wt-text-muted">
              <Info className="mt-0.5 size-4 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden />
              {WFH_COPY.talentPoolNotice}
            </p>
          ) : (
            <LeaveManagerSelector
              label={WFH_COPY.managersLabel}
              required
              selectedEmails={managerEmails}
              onChange={onManagerEmailsChange}
              disabled={busy || projectsLoading}
            />
          )}
          <TextAreaField
            label={WFH_COPY.commentsLabel}
            required
            value={form.comments}
            onChange={(v) => onFormChange((p) => ({ ...p, comments: v }))}
          />
        </div>
        <div className="mt-6 flex items-center justify-end gap-3 border-t border-wt-border pt-5">
          <RequiredHint className="mr-auto" />
          {editing ? (
            <Button variant="ghost" type="button" onClick={onCancelEdit} disabled={busy}>
              {WFH_COPY.cancelEdit}
            </Button>
          ) : null}
          <Button variant="brand" type="button" className="px-6" disabled={busy || projectsLoading} data-request-send onClick={onSubmit}>
            {submitLabel(busy, editing)}
          </Button>
        </div>
      </section>
    </div>
  );
}
