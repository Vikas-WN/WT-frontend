"use client";

import { useState } from "react";

import { useLoad } from "@/components/dashboard/pulse/admin/useLoad";
import { LevelPill } from "@/components/dashboard/pulse/insights/InsightsParts";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { Skeleton } from "@/components/ui/skeleton";
import { hrmsService } from "@/services/hrms.service";
import type { MonthlySubmissionItem, ScoreBreakdown } from "@/types/kpi";

/** What the review would score if it is approved now, and from what; or the final score once it is approved. */
export function ScorePanel({ submission, canScore }: { submission: MonthlySubmissionItem; canScore: boolean }) {
  const [tick, setTick] = useState(0);
  const breakdown = useLoad<ScoreBreakdown>(
    () => (canScore ? hrmsService.getMonthlySubmissionScoreBreakdown(submission.id) : Promise.reject(new Error("not scoreable"))),
    [submission.id, submission.updated_at, canScore, tick]
  );
  if (!canScore) {
    if (submission.final_score == null) return null;
    return (
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-wt-text-muted">
        Final score <LevelPill score={Number(submission.final_score)} exact />
        {submission.promotion_eligible ? <span className="text-wt-success">Promotion eligible</span> : null}
      </p>
    );
  }
  if (breakdown.status === "loading" && !breakdown.data) return <Skeleton className="h-16 w-full" />;
  // Don't hide the score the approver is about to sign off: say it failed and offer a retry.
  if (!breakdown.data) return <LoadFailed variant="inline" what="the score preview" onRetry={() => setTick((t) => t + 1)} />;
  const b = breakdown.data;
  return (
    <SummaryStrip
      label="Score preview"
      items={[
        { id: "total", label: "Score if approved", value: <LevelPill score={b.total_score} short exact size="md" />, hint: b.promotion_eligible ? "Promotion eligible" : "Below the promotion score" },
        { id: "kpis", label: `KPIs, ${Math.round(b.kpi_weight * 100)}%`, value: b.weighted_kpi_component.toFixed(2), hint: `${b.normalized_kpi_score} of 5 average` },
        { id: "values", label: `Values, ${Math.round(b.values_weight * 100)}%`, value: b.weighted_values_component.toFixed(2), hint: `${b.normalized_values_score} of 5 average` },
        { id: "brownie", label: "Brownie points", value: b.brownie_points.toFixed(2), hint: `${b.certification_points} certifications, ${b.recognition_points} recognition` },
      ]}
    />
  );
}
