"use client";

import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { HOME_APPROVALS_COPY as COPY } from "@/constants/homeCards";
import { HALF_DAY_SUFFIX } from "@/constants/leaveRequest";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { giveFeedback } from "@/lib/feedback";
import { notifyError, notifySuccess } from "@/lib/notify";
import { formatUserRequestTypeLabel } from "@/utils/actionToast";
import { canApproveInline, wfhExceptionNeedsHr, type PendingApprovalItem } from "@/utils/homePendingApprovals";
import { formatShortRange } from "@/utils/shortDateRange";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";
import { updateUserRequestStatus } from "@/utils/userRequest";

const REVIEW_HREF = DASHBOARD_ROUTES["leave-team"];

/** One request with the decision in the row. Declining needs a reason, so it opens the full review. */
export function ApprovalRow({ item, canDecideException, onApproved }: { item: PendingApprovalItem; canDecideException: boolean; onApproved: () => void }) {
  // UI state: whether the approve call is in flight.
  const [busy, setBusy] = useState(false);
  const dates = item.start && item.end ? formatShortRange(item.start, item.end) : item.from;
  // A custom WFH exception longer than the manager limit is HR/Admin only; managers can see it but not act (the API rejects it).
  const locked = item.type === "WFH_EXCEPTION" && !canDecideException && wfhExceptionNeedsHr(item.start, item.end);

  const approve = async () => {
    setBusy(true);
    try {
      await updateUserRequestStatus(Number(item.id), "APPROVED");
      giveFeedback("approve");
      notifySuccess(COPY.approved);
      onApproved();
    } catch (error) {
      notifyError(toUserFriendlyApiErrorMessage(error, COPY.approveFailed));
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2">
      <PersonFace name={item.requester} who={personKey({ email: item.requesterEmail })} />
      <div className="min-w-[9rem] flex-1">
        <p className="truncate text-sm font-medium text-wt-text">{item.requester}</p>
        <p className="text-xs text-wt-text-muted">
          {formatUserRequestTypeLabel(item.type)} · {dates}{item.isHalfDay ? HALF_DAY_SUFFIX : ""}
        </p>
      </div>
      {locked ? (
        <p className="max-w-64 text-xs text-wt-text-muted">{COPY.hrOnlyHint}</p>
      ) : (
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {canApproveInline(item.type) ? (
            <>
              <Button size="sm" variant="ghost" nativeButton={false} title={COPY.declineHint} aria-label={COPY.declineFor(item.requester)} render={<Link href={REVIEW_HREF} />}>{COPY.decline}</Button>
              <Button size="sm" variant="outline" disabled={busy} aria-label={COPY.approveFor(item.requester)} onClick={() => void approve()}>
                {busy ? <Loader2 className="animate-spin" aria-hidden /> : null}
                {COPY.approve}
              </Button>
            </>
          ) : (
            <Button size="sm" variant="outline" nativeButton={false} aria-label={COPY.reviewFor(item.requester)} render={<Link href={REVIEW_HREF} />}>{COPY.review}</Button>
          )}
        </div>
      )}
    </li>
  );
}
