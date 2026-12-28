"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { Paperclip } from "lucide-react";
import { LeaveRequestStatusBadge } from "@/components/dashboard/leave/LeaveRequestStatusBadge";
import { DetailList, type DetailItem } from "@/components/dashboard/ui/DetailList";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { LINK_CLASS } from "@/components/dashboard/ui/uiLayout";
import { RequestStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { TEAM_LEAVE_COPY as COPY } from "@/constants/leavePage";
import type { LeaveRequestDetailView } from "@/types/leaveRequestDetail";
import { documentHref } from "@/utils/documentLinks";
import { LEAVE_ATTACHMENT_COPY } from "@/utils/leaveAttachmentRules";

type LeaveRequestDetailPanelProps = {
  view: LeaveRequestDetailView | null;
  busy: boolean;
  onClose: () => void;
  onApprove: (view: LeaveRequestDetailView) => void;
  onReject: (view: LeaveRequestDetailView) => void;
};

/** Everything about one request beside the list, with the decision at the bottom. */
export function LeaveRequestDetailPanel({ view, busy, onClose, onApprove, onReject }: LeaveRequestDetailPanelProps) {
  if (!view) return null;
  const L = COPY.details;
  // Stored attachments open through the access-checked download (the employee, their approvers and HR may open them).
  const attachmentHref = documentHref(view.attachmentUrl);
  const items: DetailItem[] = [
    { label: L.type, value: view.requestTypeLabel },
    { label: L.applied, value: view.appliedOn },
    { label: L.dates, value: view.duration },
    { label: L.days, value: view.isHalfDay ? `${view.days} (${L.halfDay})` : view.days },
    ...(view.hasDualManagers
      ? [
          { label: L.primary, value: <RequestStatusBadge status={view.managerStatus || "PENDING"} /> },
          { label: L.secondary, value: <RequestStatusBadge status={view.secondaryStatus || "PENDING"} /> },
        ]
      : []),
    { label: L.comment, value: view.employeeComments, wide: true },
    ...(view.managerReason ? [{ label: L.managerReason, value: view.managerReason, wide: true }] : []),
    ...(view.hrReason ? [{ label: L.hrReason, value: view.hrReason, wide: true }] : []),
  ];

  return (
    <SidePanel
      open
      onClose={onClose}
      title={<WithFace name={view.employee} who={personKey({ email: view.email })}>{view.employee}</WithFace>}
      description={view.email ?? undefined}
      footer={
        view.canApprove || view.canReject ? (
          <>
            {view.canApprove ? <Button type="button" variant="brand" disabled={busy} onClick={() => onApprove(view)}>{COPY.approve}</Button> : null}
            {view.canReject ? <Button type="button" variant="outline" className="text-wt-danger" disabled={busy} onClick={() => onReject(view)}>{COPY.reject}</Button> : null}
          </>
        ) : view.blockedHint ? <p className="text-sm text-wt-text-muted">{view.blockedHint}</p> : undefined
      }
    >
      <div className="space-y-4">
        <LeaveRequestStatusBadge status={view.status || view.managerStatus || "PENDING"} request={view.request} />
        <DetailList items={items} />
        {attachmentHref ? (
          <a href={attachmentHref} target="_blank" rel="noopener noreferrer" className={`${LINK_CLASS} inline-flex min-h-6 items-center gap-2 text-sm`}>
            <Paperclip className="size-4" aria-hidden />{LEAVE_ATTACHMENT_COPY.detailLink}
          </a>
        ) : null}
      </div>
    </SidePanel>
  );
}
