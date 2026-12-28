"use client";

import { SubmissionDetail } from "@/components/dashboard/pulse/admin/SubmissionDetail";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import type { MonthlySubmissionItem } from "@/types/kpi";
import { formatMonthLabel } from "@/utils/pulseMonth";

/** The same review as in Approvals, in a side panel: for opening one from elsewhere (a person's KPI report) without
 *  leaving that screen. */
export function SubmissionReviewSheet({ submission, onClose, onDone }: { submission: MonthlySubmissionItem; onClose: () => void; onDone: () => void }) {
  return (
    <SidePanel open onClose={onClose} title={`${formatMonthLabel(submission.month)} review`} width="xl">
      <SubmissionDetail submission={submission} onDone={onDone} />
    </SidePanel>
  );
}
