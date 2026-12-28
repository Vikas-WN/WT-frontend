"use client";

import { RequestReversalActions } from "@/components/dashboard/leave/RequestReversalActions";
import { Button } from "@/components/ui/button";
import { TEAM_LEAVE_COPY as COPY } from "@/constants/leavePage";
import type { LeaveAccess } from "@/hooks/leave/useLeaveAccess";
import type { LeaveRequestDetailView } from "@/types/leaveRequestDetail";

type TeamRequestActionsProps = {
  view: LeaveRequestDetailView;
  access: LeaveAccess;
  disabled: boolean;
  onApprove: () => void;
  onReject: () => void;
  onChanged: () => Promise<void>;
};

/** What this person can do with a request now: decide it, wait for someone else, or take a decision back. */
export function TeamRequestActions({ view, access, disabled, onApprove, onReject, onChanged }: TeamRequestActionsProps) {
  const name = (action: string) => COPY.decide(action, view.employee, view.duration);
  if (view.canApprove || view.canReject) {
    return (
      <div className="flex gap-1.5 md:justify-end">
        {view.canApprove ? <Button type="button" variant="outline" size="sm" disabled={disabled} aria-label={name(COPY.approve)} onClick={onApprove}>{COPY.approve}</Button> : null}
        {view.canReject ? <Button type="button" variant="outline" size="sm" className="text-wt-danger" disabled={disabled} aria-label={name(COPY.reject)} onClick={onReject}>{COPY.reject}</Button> : null}
      </div>
    );
  }
  if (view.blockedHint) return <p className="text-xs whitespace-normal text-wt-text-muted md:text-right">{view.blockedHint}</p>;
  return <RequestReversalActions row={view.request ?? {}} actorEmail={access.userEmail} isHrOrAdmin={access.hasHrAccess} onChanged={onChanged} />;
}
