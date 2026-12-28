"use client";

import { Button } from "@/components/ui/button";
import { LEAVE_PAGE_COPY } from "@/constants/leavePage";
import { REQUEST_REVERSAL_COPY } from "@/constants/requestReversal";
import { canEmployeeCancelApproved, canHrCancelApproved, isEmployeeEditableUserRequest, resolveUserRequestId } from "@/utils/userRequest";

const COPY = LEAVE_PAGE_COPY.requests;
/** Today in the office time zone as yyyy-mm-dd, which is what "starts today or later" is measured against. */
const todayInOfficeZone = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

type MyRequestActionsProps = {
  row: Record<string, unknown>;
  dates: string;
  disabled: boolean;
  onEdit: (row: Record<string, unknown>) => void;
  onRevoke: (requestId: string) => void;
  onCancel?: (requestId: string) => void;
};

/** What the sender can still do: change or withdraw a pending request, cancel an approved one, or ask HR. */
export function MyRequestActions({ row, dates, disabled, onEdit, onRevoke, onCancel }: MyRequestActionsProps) {
  const requestId = resolveUserRequestId(row);
  const off = disabled || !requestId;
  if (isEmployeeEditableUserRequest(row)) {
    return (
      <div className="flex gap-1.5 md:justify-end">
        <Button variant="outline" size="sm" type="button" disabled={off} aria-label={COPY.named(COPY.edit, dates)} onClick={() => onEdit(row)}>{COPY.edit}</Button>
        <Button variant="outline" size="sm" type="button" className="text-wt-danger" disabled={off} aria-label={COPY.named(COPY.remove, dates)} onClick={() => onRevoke(requestId)}>{COPY.remove}</Button>
      </div>
    );
  }
  if (onCancel && canEmployeeCancelApproved(row, todayInOfficeZone())) {
    return <Button variant="outline" size="sm" type="button" className="text-wt-danger" disabled={off} aria-label={COPY.named(REQUEST_REVERSAL_COPY.cancel, dates)} onClick={() => onCancel(requestId)}>{REQUEST_REVERSAL_COPY.cancel}</Button>;
  }
  // The leave has started: only HR can cancel it now.
  if (canHrCancelApproved(row)) return <p className="text-xs whitespace-normal text-wt-text-muted">{REQUEST_REVERSAL_COPY.contactHr}</p>;
  return null;
}
