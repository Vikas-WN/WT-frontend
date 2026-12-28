"use client";

import { RatingSection, type RatingLine } from "@/components/dashboard/pulse/employee/RatingSection";
import { StagePipeline } from "@/components/dashboard/pulse/shared/StagePipeline";
import { StatusPill } from "@/components/dashboard/pulse/shared/StatusPill";
import { statusMeta } from "@/components/dashboard/pulse/shared/submissionStatus";
import { PULSE_SUMMARY_COPY as COPY } from "@/constants/pulseSummaryCopy";
import { actorName } from "@/utils/pulse/actorName";
import { groupKpisByParameter, hasKpiParameters } from "@/utils/kpiParameters";
import type { MonthlySubmissionItem } from "@/types/kpi";

/** Under a parameter's ratings: the employee's overall comment on it and, once shown, the manager's. */
function ParameterOverall({ mine, manager }: { mine: string; manager: string | null }) {
  if (!mine.trim() && !manager?.trim()) return null;
  return (
    <div className="grid gap-3 border-t border-wt-border px-4 py-3 text-sm sm:grid-cols-2">
      <div className="min-w-0">
        <p className="text-xs font-medium text-wt-text-muted">{COPY.myOverallComment}</p>
        <p className="mt-0.5 whitespace-pre-wrap text-wt-text [overflow-wrap:anywhere]">{mine.trim() || "—"}</p>
      </div>
      {manager !== null ? (
        <div className="min-w-0">
          <p className="text-xs font-medium text-wt-text-muted">{COPY.managerOverallComment}</p>
          <p className="mt-0.5 whitespace-pre-wrap text-wt-text [overflow-wrap:anywhere]">{manager.trim() || "—"}</p>
        </div>
      ) : null}
    </div>
  );
}

/** Read-only view of one month's review: progress and the ratings side by side (yours, your manager's). Used once the
 *  review has left the employee, and for months whose window has closed. */
export function SubmissionSummary({ submission }: { submission: MonthlySubmissionItem }) {
  const meta = statusMeta(submission.review_status);
  const approved = submission.review_status === "APPROVED";
  const params = hasKpiParameters(submission.kpi_details);
  // The manager's ratings, reasons and comments reach the employee only once HR has approved the review (the API also
  // withholds them before that).
  const showManager = approved;
  const evaluation = submission.manager_evaluation;
  const mine = new Map(submission.kpi_ratings.map((r) => [r.kpi_id, r]));

  const kpiGroups = groupKpisByParameter(submission.kpi_details).map((group) => ({
    key: group.parameter ?? "_none",
    parameter: group.parameter,
    title: params ? (group.parameter ?? COPY.otherParameter) : COPY.columns.kpi,
    lines: group.items.map((kpi): RatingLine => ({
      id: String(kpi.id),
      name: kpi.kpi_name,
      mine: mine.get(kpi.id)?.rating,
      myComment: mine.get(kpi.id)?.comment ?? "",
      manager: evaluation?.kpi_ratings[String(kpi.id)],
      managerComment: evaluation?.kpi_comments?.[String(kpi.id)] ?? "",
    })),
  }));
  const valueLines = submission.value_ratings.map((v): RatingLine => ({
    id: String(v.value_id),
    name: submission.value_details.find((d) => d.id === v.value_id)?.name ?? `Value #${v.value_id}`,
    mine: v.rating,
    myComment: v.comment ?? "",
    manager: evaluation?.value_ratings[String(v.value_id)],
    managerComment: evaluation?.value_comments?.[String(v.value_id)] ?? "",
  }));
  const author = submission.manager_review ?? evaluation;
  const overallComment = submission.manager_review?.comments || (showManager ? evaluation?.comments : "");

  return (
    <div className="space-y-4">
      {/* No monthly score here: employees only see a six-month result, once its cycle ends (My KPI summary). */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="flex flex-wrap items-center gap-2 text-sm text-wt-text-muted">
          <StatusPill status={submission.review_status} />
          {approved ? "This review is final." : meta.waitingOn === "Employee" ? "Waiting on you." : `Waiting on: ${meta.waitingOn.toLowerCase()}.`}
        </p>
        <StagePipeline row={submission} showLabels />
      </div>

      {overallComment ? (
        <figure className="border-l-2 border-wt-border-md pl-4">
          <blockquote className="max-w-[84ch] whitespace-pre-wrap text-sm text-wt-text">{overallComment}</blockquote>
          <figcaption className="mt-1 text-xs text-wt-text-muted">{COPY.managerComment}{author?.reviewed_by ? `, ${actorName(author.reviewed_by_name, author.reviewed_by)}` : ""}</figcaption>
        </figure>
      ) : null}

      <section aria-label="Ratings" className="overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1">
        {kpiGroups.map((group) => (
          <div key={group.key}>
            <RatingSection title={group.title} lines={group.lines} showManager={showManager} />
            {params && group.parameter ? (
              <ParameterOverall
                mine={submission.parameter_comments?.[group.parameter] ?? ""}
                manager={showManager ? (evaluation?.parameter_comments?.[group.parameter] ?? "") : null}
              />
            ) : null}
          </div>
        ))}
        {valueLines.length > 0 ? <RatingSection title={COPY.valuesHeading} lines={valueLines} showManager={showManager} /> : null}
        {!showManager ? <p className="border-t border-wt-border px-4 py-2.5 text-xs text-wt-text-muted">{COPY.managerPending}</p> : null}
      </section>
    </div>
  );
}
