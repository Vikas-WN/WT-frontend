"use client";

import { useState } from "react";
import { ApiError } from "@/api/error";
import { DateField } from "@/components/dashboard/leave/DateField";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { Button } from "@/components/ui/button";
import { RequiredMark } from "@/components/ui/required-mark";
import { Textarea } from "@/components/ui/textarea";
import { REASON_COPY, REQUEST_REASON_MAX_LENGTH } from "@/constants/requestReason";
import { WFH_EXCEPTION_COPY as COPY } from "@/constants/wfhRequest";
import { showErrorToast } from "@/lib/toast";
import { compareApiDates, normalizeToApiDate, parseApiDate } from "@/utils/apiDate";

type ExceptionPayload = { request_from_date: string; request_to_date: string; comments: string };
type WfhExceptionModalProps = { open: boolean; onClose: () => void; onSubmit: (payload: ExceptionPayload) => Promise<void> };

function problemWith(from: string, to: string, reason: string): string | null {
  if (!from || !parseApiDate(from)) return "Please provide a valid Start Date (dd/mm/yyyy).";
  if (!to || !parseApiDate(to)) return "Please provide a valid End Date (dd/mm/yyyy).";
  if (compareApiDates(from, to) > 0) return "Start Date cannot be after the End Date.";
  if (!reason) return "Reason is required.";
  return reason.length > REQUEST_REASON_MAX_LENGTH ? REASON_COPY.toast(REQUEST_REASON_MAX_LENGTH) : null;
}

/** Asks HR for more than the one day a week. It starts empty every time it is opened. */
export function WfhExceptionModal(props: WfhExceptionModalProps) {
  return props.open ? <ExceptionForm {...props} /> : null;
}

function ExceptionForm({ onClose, onSubmit }: WfhExceptionModalProps) {
  // Form state, and whether it is being sent.
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const complete = Boolean(from.trim() && to.trim() && reason.trim());

  const send = async () => {
    const start = normalizeToApiDate(from.trim());
    const end = normalizeToApiDate(to.trim());
    const problem = problemWith(start, end, reason.trim());
    if (problem) {
      showErrorToast(problem);
      return;
    }
    setSaving(true);
    try {
      await onSubmit({ request_from_date: start, request_to_date: end, comments: reason.trim() });
      onClose();
    } catch (error) {
      const message = error instanceof ApiError || error instanceof Error ? error.message : "";
      showErrorToast(message || COPY.failed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SidePanel
      open
      onClose={() => { if (!saving) onClose(); }}
      title={COPY.title}
      description={COPY.intro}
      footer={
        <>
          <Button type="button" variant="brand" onClick={() => void send()} disabled={!complete || saving}>{saving ? COPY.submitting : COPY.submit}</Button>
          <Button type="button" variant="outline" onClick={onClose} disabled={saving}>{COPY.cancel}</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <DateField label={COPY.from} required value={from} onChange={setFrom} disabled={saving} positionerClassName="z-[300]" />
          <DateField label={COPY.to} required value={to} onChange={setTo} disabled={saving} positionerClassName="z-[300]" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="wfh-exception-reason" className="block text-sm font-medium text-wt-text">{COPY.reason} <RequiredMark /></label>
          <Textarea id="wfh-exception-reason" rows={4} required maxLength={REQUEST_REASON_MAX_LENGTH} value={reason} placeholder={COPY.reasonPlaceholder} disabled={saving} onChange={(event) => setReason(event.target.value)} />
        </div>
      </div>
    </SidePanel>
  );
}
