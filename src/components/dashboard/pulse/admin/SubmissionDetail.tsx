"use client";

import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import { AdminEditSubmissionForm } from "@/components/dashboard/pulse/AdminEditSubmissionForm";
import { ActivityTab } from "@/components/dashboard/pulse/admin/detail/ActivityTab";
import { DecisionBar } from "@/components/dashboard/pulse/admin/detail/DecisionBar";
import { ScorePanel } from "@/components/dashboard/pulse/admin/detail/ScorePanel";
import { WorkTab } from "@/components/dashboard/pulse/admin/detail/WorkTab";
import { RatingsComparison } from "@/components/dashboard/pulse/admin/RatingsComparison";
import { StagePipeline } from "@/components/dashboard/pulse/shared/StagePipeline";
import { StatusPill } from "@/components/dashboard/pulse/shared/StatusPill";
import { PageTabs } from "@/components/dashboard/ui/PageTabs";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useHrDecision } from "@/hooks/pulse/useHrDecision";
import type { MonthlySubmissionItem } from "@/types/kpi";
import { approvalBlock } from "@/utils/pulseApprovalQueue";
import { formatMonthLabel } from "@/utils/pulseMonth";

/** HR approves a manager-submitted review or sends it back to the manager (an approved one too, which reopens it).
 *  Sending it to the employee is the manager's call, so HR has no such action. Mirrors the backend. */
const SEND_TO_MANAGER_STATUSES = new Set(["MANAGER_SUBMITTED", "APPROVED"]);

type DetailTab = "ratings" | "work" | "activity";

function plainName(name: string): string {
  return name.split("|")[0].trim() || name;
}

/**
 * One submission, reviewed in place: who and where it stands, what it would score, the employee's and manager's
 * ratings side by side, their work and certifications, and its history. HR decides below it:
 * approve (score + lock) or send it back to the manager with comments.
 */
export function SubmissionDetail({
  submission: initial,
  onDone,
  onDelete,
}: {
  submission: MonthlySubmissionItem;
  /** After a decision or an edit: reload the list. */
  onDone: () => void;
  onDelete?: (row: MonthlySubmissionItem) => void;
}) {
  const [submission, setSubmission] = useState(initial);
  const [tab, setTab] = useState<DetailTab>("ratings");
  const [editing, setEditing] = useState(false);
  const { user } = useAuth();
  const block = approvalBlock(submission, user?.email);

  const status = submission.review_status ?? "";
  const canScore = status === "MANAGER_SUBMITTED";
  const canSendToManager = SEND_TO_MANAGER_STATUSES.has(status);
  const canEdit = Boolean(status) && status !== "DRAFT";
  const reviewerEmail = submission.manager_review?.reviewed_by?.toLowerCase();
  const manager =
    submission.managers.find((m) => m.email.toLowerCase() === reviewerEmail) ?? (submission.managers.length === 1 ? submission.managers[0] : null);
  const managerName = manager ? plainName(manager.name) : null;
  const managerSummary = submission.manager_evaluation?.comments?.trim();
  const hrNote = submission.admin_review?.action === "REJECT_MANAGER" && status !== "MANAGER_SUBMITTED" ? submission.admin_review.comments : null;

  const decision = useHrDecision(submission, managerName, onDone);
  const reviewer = submission.reviewer ? `Reviewer: ${plainName(submission.reviewer.name)}` : managerName ? `Manager: ${managerName}` : null;
  const tabs = [
    { value: "ratings", label: "Ratings" },
    { value: "work", label: submission.certifications.length ? `Work and certifications (${submission.certifications.length})` : "Work and certifications" },
    { value: "activity", label: "Activity" },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <header className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <PersonFace name={submission.employee.name} who={personKey({ email: submission.employee.email })} />
              <h2 className="text-lg font-semibold text-wt-text">{submission.employee.name}</h2>
              <StatusPill status={submission.review_status} />
            </div>
            <p className="text-sm text-wt-text-muted">{[formatMonthLabel(submission.month), submission.employee.emp_id ?? submission.employee.email, reviewer].filter(Boolean).join(" · ")}</p>
          </div>
          <div className="flex items-center gap-3">
            <StagePipeline row={submission} showLabels className="hidden 2xl:flex" />
            {canEdit && !editing ? <Button type="button" variant="outline" onClick={() => setEditing(true)}><Pencil aria-hidden /> Correct</Button> : null}
            {onDelete ? <Button type="button" variant="ghost" size="icon" onClick={() => onDelete(submission)} aria-label={`Delete ${submission.employee.name}'s submission`}><Trash2 aria-hidden /></Button> : null}
          </div>
        </div>
        {managerSummary ? (
          <p className="max-w-[84ch] whitespace-pre-wrap border-l-2 border-wt-border-md pl-3 text-sm text-wt-text"><span className="block text-xs text-wt-text-muted">{managerName ?? "Manager"}</span>{managerSummary}</p>
        ) : null}
        {hrNote ? (
          <p className="rounded-lg border border-wt-warning-line bg-wt-warning-soft px-3 py-2 text-sm text-wt-text"><b className="font-semibold">Your last note to the manager: </b>{hrNote}</p>
        ) : null}
      </header>

      {editing ? (
        <AdminEditSubmissionForm
          submission={submission}
          onCancel={() => setEditing(false)}
          onSaved={(updated) => {
            setSubmission(updated);
            setEditing(false);
            onDone();
          }}
        />
      ) : (
        <>
          <ScorePanel submission={submission} canScore={canScore} />
          <PageTabs aria-label="Review sections" value={tab} onValueChange={(next) => setTab(next as DetailTab)} items={tabs} />
          {tab === "ratings" ? <RatingsComparison submission={submission} /> : tab === "work" ? <WorkTab submission={submission} /> : <ActivityTab submission={submission} />}
          <DecisionBar decision={decision} status={status} managerName={managerName} block={block} canApprove={canScore} canSendBack={canSendToManager} />
        </>
      )}
    </div>
  );
}
