"use client";

import { managerValueEntries, ratedValueThemes } from "@/components/dashboard/pulse/manager/team/ReviewTabs";
import type { ManagerReviewDraftApi } from "@/components/dashboard/pulse/manager/useManagerReviewDraft";
import { KpiReadSection, ValueReadSection, type ReadKpiGroup, type ReasonShown } from "@/components/dashboard/pulse/shared/ReadThroughParts";
import { groupKpisByParameter } from "@/utils/kpiParameters";
import { MANAGER_KPI_COMMENT_REQUIRED_ABOVE } from "@/utils/pulseChecklist";
import { themeAnswer } from "@/utils/valueThemes";
import type { MonthlySubmissionItem } from "@/types/kpi";

// A manager's KPI reason is required above Meets Expectations (shown if written below that); a value's always is.
const KPI_REASON_SHOWN: ReasonShown = (rating, reason) => (rating ?? 0) > MANAGER_KPI_COMMENT_REQUIRED_ABOVE || reason.trim().length > 0;
const VALUE_REASON_SHOWN: ReasonShown = () => true;

/** The manager's last step, laid out exactly like the employee's: everything they rated, with an Edit on each line. */
export function ManagerReadThrough({
  submission,
  draft,
  onEdit,
}: {
  submission: MonthlySubmissionItem;
  draft: ManagerReviewDraftApi;
  onEdit: (kind: "kpi" | "value", id: number) => void;
}) {
  const { fields } = draft;
  const groups: ReadKpiGroup[] = groupKpisByParameter(submission.kpi_details).map((group) => ({
    key: group.parameter ?? "_all",
    parameter: group.parameter,
    weight: group.weight,
    lines: group.items.map((kpi) => ({ id: kpi.id, title: kpi.kpi_name, rating: fields.kpi[kpi.id] ?? null, reason: fields.kpiComments[kpi.id] ?? "" })),
    overall: group.parameter ? (fields.parameterComments[group.parameter] ?? "") : undefined,
  }));
  const themes = ratedValueThemes(submission);
  return (
    <div className="space-y-4">
      <div className="px-1">
        <h2 className="text-lg font-semibold tracking-[-0.01em] text-wt-text">Read it through, then send</h2>
        <p className="mt-1 text-sm leading-relaxed text-wt-text-muted">This is what goes to HR. Use Edit on any line to change it. Nothing here shows a score.</p>
      </div>
      <KpiReadSection groups={groups} reasonShown={KPI_REASON_SHOWN} onEdit={(id) => onEdit("kpi", id)} />
      {themes.length > 0 ? (
        <ValueReadSection
          lines={themes.map((theme) => {
            const answer = themeAnswer(theme, managerValueEntries(draft, theme));
            return { id: theme.id, title: theme.title, rating: answer.rating, reason: answer.comment };
          })}
          reasonShown={VALUE_REASON_SHOWN}
          onEdit={(id) => onEdit("value", id)}
        />
      ) : null}
    </div>
  );
}
