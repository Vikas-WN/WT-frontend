"use client";

import { useState } from "react";

import { ApiError } from "@/api/error";
import { notifyError, notifySuccess } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import type { MonthlySubmissionItem } from "@/types/kpi";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

export const MIN_SEND_BACK = 10;

const plainName = (name: string) => name.split("|")[0].trim() || name;

/** HR's answer to a review: approve it (score and lock), or send it back to the manager with comments. */
export function useHrDecision(submission: MonthlySubmissionItem, managerName: string | null, onDone: () => void) {
  // What HR has typed; kept here so it survives a look at another tab or the correction form.
  const [comments, setComments] = useState("");
  const [techShowcase, setTechShowcase] = useState("");
  const [scoreOverride, setScoreOverride] = useState("");
  // Which decision is being sent.
  const [busy, setBusy] = useState<"APPROVE" | "REJECT_MANAGER" | null>(null);

  const decide = async (action: "APPROVE" | "REJECT_MANAGER") => {
    if (action === "REJECT_MANAGER" && comments.trim().length < MIN_SEND_BACK) {
      notifyError(`Add at least ${MIN_SEND_BACK} characters of comments for ${managerName ?? "the manager"} before sending it back.`);
      return;
    }
    const override = scoreOverride.trim() ? Number(scoreOverride) : null;
    if (action === "APPROVE" && override !== null && !(override >= 1 && override <= 10)) {
      notifyError("The final score override must be a number between 1 and 10.");
      return;
    }
    setBusy(action);
    try {
      await hrmsService.submitAdminReview(submission.id, {
        action,
        comments,
        tech_showcase: techShowcase.trim() || null,
        ...(action === "APPROVE" && override !== null ? { final_score: override } : {}),
      });
      notifySuccess(
        action === "APPROVE"
          ? `Approved ${plainName(submission.employee.name)}'s review.`
          : `Sent back to ${managerName ?? "the manager"} with your comments.`
      );
      onDone();
    } catch (error) {
      notifyError(toUserFriendlyApiErrorMessage(error, error instanceof ApiError ? error.message : "Couldn't save your decision."));
    } finally {
      setBusy(null);
    }
  };

  return { comments, setComments, techShowcase, setTechShowcase, scoreOverride, setScoreOverride, busy, decide };
}

export type HrDecision = ReturnType<typeof useHrDecision>;
