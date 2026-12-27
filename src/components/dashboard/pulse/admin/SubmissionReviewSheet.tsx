"use client";

import { X } from "lucide-react";

import { SubmissionDetail } from "@/components/dashboard/pulse/admin/SubmissionDetail";
import { ModalPortal } from "@/components/dashboard/ui/ModalPortal";
import { Button } from "@/components/ui/button";
import type { MonthlySubmissionItem } from "@/types/kpi";

/** The same review pane as the approval workspace, slid in from the right — for opening a review from elsewhere
 *  (e.g. an employee's KPI report) without leaving that screen. */
export function SubmissionReviewSheet({
  submission,
  onClose,
  onDone,
}: {
  submission: MonthlySubmissionItem;
  onClose: () => void;
  onDone: () => void;
}) {
  return (
    <ModalPortal onEscape={onClose}>
      <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]" role="presentation" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div role="dialog" aria-modal="true" aria-label={`${submission.employee.name}'s review`} className="flex h-full w-full max-w-5xl flex-col overflow-y-auto bg-wt-bg p-4 shadow-[var(--wt-shadow-lg)] sm:p-6">
          <div className="mb-3 flex justify-end">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              <X className="size-4" /> Close
            </Button>
          </div>
          <SubmissionDetail submission={submission} onDone={onDone} />
        </div>
      </div>
    </ModalPortal>
  );
}
