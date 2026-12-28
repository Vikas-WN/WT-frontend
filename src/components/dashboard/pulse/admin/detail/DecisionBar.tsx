"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";

import { ANSWER_FIELD_CLASS } from "@/components/dashboard/pulse/shared/choiceStyle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MIN_SEND_BACK, type HrDecision } from "@/hooks/pulse/useHrDecision";
import { cn } from "@/lib/utils";

interface DecisionBarProps {
  decision: HrDecision;
  status: string;
  managerName: string | null;
  /** Why this person may not approve it themselves. */
  block: "own" | "reviewed-as-manager" | null;
  canApprove: boolean;
  canSendBack: boolean;
}

function waitingNote(status: string, managerName: string | null): string {
  if (status === "DRAFT" || status === "NEEDS_REVIEW") return "With the employee. There is nothing for HR to decide yet.";
  if (status === "SUBMITTED" || status === "NEEDS_MANAGER_REVIEW") return `With ${managerName ?? "the manager"}. It comes to you once they submit it.`;
  return "Nothing to decide on this review.";
}

function approvalNote(canApprove: boolean, block: DecisionBarProps["block"]): string {
  if (!canApprove) return "This review is approved. Sending it back reopens it for the manager.";
  if (block === "reviewed-as-manager") return "You reviewed this as its manager, so another HR or Admin gives the final approval.";
  if (block === "own") return "This is your own review; another HR or Admin approves it.";
  return "Approving sets the final score and locks the review.";
}

/** HR's decision under the review: approve it, or send it back to the manager with comments. */
export function DecisionBar({ decision, status, managerName, block, canApprove, canSendBack }: DecisionBarProps) {
  // Whether the rarely used approval options are unfolded.
  const [showOptions, setShowOptions] = useState(false);
  // An approved review keeps its decision folded away until HR chooses to reopen it.
  const [reopening, setReopening] = useState(false);
  const manager = managerName ?? "the manager";

  if (!canApprove && !canSendBack) return <p className="border-t border-wt-border pt-4 text-sm text-wt-text-muted">{waitingNote(status, managerName)}</p>;
  if (status === "APPROVED" && !reopening) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-wt-border pt-4">
        <p className="text-sm text-wt-text-muted">Approved and locked. Need a change? Send it back to {manager} to reopen it.</p>
        <Button type="button" variant="outline" onClick={() => setReopening(true)}>Reopen…</Button>
      </div>
    );
  }
  return (
    <section aria-label="Your decision" className="space-y-3 border-t border-wt-border pt-4">
      <div>
        <label htmlFor="hr-decision-comments" className="text-sm font-medium text-wt-text">Comments for {manager}</label>
        <p id="hr-decision-comments-hint" className="text-xs text-wt-text-muted">What should they look at again? Needed to send it back, at least {MIN_SEND_BACK} characters.</p>
        <textarea id="hr-decision-comments" aria-describedby="hr-decision-comments-hint" value={decision.comments} onChange={(e) => decision.setComments(e.target.value)} rows={2} className={cn(ANSWER_FIELD_CLASS, "mt-1.5 min-h-16")} />
      </div>
      {canApprove ? (
        <div>
          <button type="button" onClick={() => setShowOptions((v) => !v)} aria-expanded={showOptions} className="inline-flex min-h-6 cursor-pointer items-center gap-1 text-sm text-wt-text-muted hover:text-wt-text">
            <ChevronRight className={cn("size-4 transition-transform motion-reduce:transition-none", showOptions && "rotate-90")} aria-hidden /> Approval options (tech showcase, score override)
          </button>
          {showOptions ? (
            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-medium text-wt-text">
                <span className="block">Tech showcase (optional)</span>
                <Input value={decision.techShowcase} onChange={(e) => decision.setTechShowcase(e.target.value)} maxLength={500} placeholder="A notable technical contribution" />
              </label>
              <label className="space-y-1.5 text-sm font-medium text-wt-text">
                <span className="block">Final score override (optional)</span>
                <Input type="number" min={1} max={10} step={0.01} value={decision.scoreOverride} onChange={(e) => decision.setScoreOverride(e.target.value)} placeholder="Blank uses the computed score" />
              </label>
            </div>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        {canApprove ? (
          <Button type="button" disabled={decision.busy !== null || block !== null} onClick={() => void decision.decide("APPROVE")}>{decision.busy === "APPROVE" ? "Approving…" : "Approve"}</Button>
        ) : null}
        {canSendBack ? (
          <Button type="button" variant="outline" disabled={decision.busy !== null} onClick={() => void decision.decide("REJECT_MANAGER")}>{decision.busy === "REJECT_MANAGER" ? "Sending…" : `Send back to ${managerName ?? "manager"}`}</Button>
        ) : null}
        <p className="text-sm text-wt-text-muted">{approvalNote(canApprove, block)}</p>
      </div>
    </section>
  );
}
