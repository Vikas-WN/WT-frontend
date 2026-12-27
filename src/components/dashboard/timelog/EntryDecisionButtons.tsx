"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ApprovalRemarkModal } from "@/components/dashboard/timelog/ApprovalRemarkModal/ApprovalRemarkModal";
import { TIMELOG_REVIEW_COPY as COPY } from "@/constants/timelogReview";
import { useTimelogEntryDecision } from "@/hooks/timelog/useTimelogEntryDecision";

/** Approve / Reject for one submitted entry; rejecting asks for a remark. */
export function EntryDecisionButtons({ timelogId, summary }: { timelogId: number; summary: string }) {
  const decision = useTimelogEntryDecision(timelogId);
  // UI state: whether the reject-with-remark dialog is open.
  const [rejecting, setRejecting] = useState(false);
  return (
    <div className="flex gap-2">
      <Button size="sm" variant="outline" type="button" disabled={decision.busy} onClick={decision.approve}
        className="border-emerald-500/50 text-emerald-700 dark:text-emerald-300">
        {COPY.approveEntry}
      </Button>
      <Button size="sm" variant="destructive" type="button" disabled={decision.busy} onClick={() => setRejecting(true)}>
        {COPY.rejectEntry}
      </Button>
      <ApprovalRemarkModal
        open={rejecting}
        title={COPY.rejectEntryTitle}
        description={`${summary}. ${COPY.rejectEntryDescription}`}
        actionLabel={COPY.rejectEntry}
        actionVariant="destructive"
        loading={decision.busy}
        remarkPlaceholder={COPY.rejectPlaceholder}
        onConfirm={(remark) => {
          setRejecting(false);
          decision.reject(remark);
        }}
        onCancel={() => setRejecting(false)}
      />
    </div>
  );
}
