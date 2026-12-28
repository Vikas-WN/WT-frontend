"use client";

import { useState } from "react";

import { DetailList } from "@/components/dashboard/ui/DetailList";
import { Button } from "@/components/ui/button";
import { RequiredMark } from "@/components/ui/required-mark";
import { Textarea } from "@/components/ui/textarea";
import { QUICK_ACTION_COPY as COPY } from "@/constants/quickAction";
import type { QuickActionDecision, QuickActionPreview, QuickActionRequest } from "@/types/quickAction";

const REASON_ID = "reject-reason";

function halfDayText(request: QuickActionRequest): string | null {
  if (request.is_half_day) return COPY.halfDay;
  if (request.half_day_first && request.half_day_last) return COPY.halfDayBoth;
  if (request.half_day_first) return COPY.halfDayFirst;
  return request.half_day_last ? COPY.halfDayLast : null;
}

type QuickActionCardProps = {
  preview: QuickActionPreview;
  busy: boolean;
  onDecide: (action: QuickActionDecision, message?: string) => void;
};

/** The request and the two choices. Rejecting asks for a reason first (the backend requires one). */
export function QuickActionCard({ preview, busy, onDecide }: QuickActionCardProps) {
  // UI state: whether the reason step is showing, and what has been typed.
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const request = preview.request;
  if (!request) return null;
  const halfDay = halfDayText(request);
  const dates = request.from_date === request.to_date ? request.from_date : `${request.from_date} – ${request.to_date}`;

  return (
    <div className="space-y-5 p-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-wt-text [overflow-wrap:anywhere]">{COPY.title(request.requester, request.type)}</h1>
        <p className="text-sm text-wt-text-muted">{COPY.greeting(preview.approver_name ?? "there")}</p>
      </div>
      <DetailList
        columns={1}
        items={[
          { label: COPY.dates, value: <span className="tabular-nums">{dates}{halfDay ? ` · ${halfDay}` : ""}</span> },
          ...(request.reason ? [{ label: COPY.reason, value: <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">{request.reason}</span> }] : []),
        ]}
      />
      {rejecting ? (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <label htmlFor={REASON_ID} className="block text-sm font-medium text-wt-text">{COPY.rejectReasonLabel} <RequiredMark /></label>
            <Textarea id={REASON_ID} aria-required autoFocus rows={3} value={reason} onChange={(event) => setReason(event.target.value)} placeholder={COPY.rejectReasonPlaceholder} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="destructive" disabled={busy || !reason.trim()} onClick={() => onDecide("REJECTED", reason)}>{busy ? COPY.sending : COPY.rejectConfirm}</Button>
            <Button type="button" variant="outline" disabled={busy} onClick={() => setRejecting(false)}>{COPY.back}</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="brand" className="flex-1" disabled={busy} onClick={() => onDecide("APPROVED")}>{busy ? COPY.sending : COPY.approve}</Button>
          <Button type="button" variant="outline" className="flex-1" disabled={busy} onClick={() => setRejecting(true)}>{COPY.reject}</Button>
        </div>
      )}
      <p className="text-xs text-wt-text-muted">{COPY.secureNote}</p>
    </div>
  );
}
