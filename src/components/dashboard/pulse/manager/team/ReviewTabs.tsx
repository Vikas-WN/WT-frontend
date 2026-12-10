"use client";

import { recognitionLabel } from "@/constants/pulseRecognitions";
import { explainedRowDomId } from "@/components/dashboard/pulse/ExplainedRatingRow";
import { SideBySideRow } from "@/components/dashboard/pulse/manager/SideBySideRow";
import type { ManagerReviewDraftApi } from "@/components/dashboard/pulse/manager/useManagerReviewDraft";
import { ThemeCards } from "@/components/dashboard/pulse/shared/ThemeCards";
import { ParameterScreens, type ParameterGroup } from "@/components/dashboard/pulse/shared/ParameterScreens";
import { ParameterCommentField } from "@/components/dashboard/pulse/shared/ParameterCommentField";
import { formatWeight, groupKpisByParameter, hasKpiParameters } from "@/utils/kpiParameters";
import { groupValuesIntoThemes, themeAnswer, type ValueEntry, type ValueTheme } from "@/utils/valueThemes";
import { isExplained, MANAGER_KPI_COMMENT_REQUIRED_ABOVE } from "@/utils/pulseChecklist";
import type { MonthlySubmissionItem, SubmissionKpiDetail as KpiDetail } from "@/types/kpi";

export type ReviewTab = "kpis" | "values" | "notes" | "discussion" | "submit";
type Nav = { label: string; onClick: () => void };
type Target = { key: number; nonce: number } | null;

/** The Webknot values the employee rated, grouped into their themes (the way the employee answered them). */
export function ratedValueThemes(submission: MonthlySubmissionItem): ValueTheme[] {
  // Every value the employee rated needs the manager's answer, so a value missing from the details still gets a screen.
  const details = new Map(submission.value_details.map((d) => [d.id, d]));
  return groupValuesIntoThemes(
    submission.value_ratings.map((r) => {
      const d = details.get(r.value_id);
      return { id: r.value_id, title: d?.name ?? `Value #${r.value_id}`, evaluation_criteria: d?.evaluation_criteria ?? null };
    })
  );
}

/** The manager's shared draft for a set of values, in the shape themeAnswer reads. */
export function managerValueEntries(draft: ManagerReviewDraftApi, theme: ValueTheme): ValueEntry[] {
  return theme.values.map((v) => ({ value_id: v.id, rating: draft.fields.values[v.id] ?? 0, comment: draft.fields.valueComments[v.id] ?? "" }));
}

export function employeeFirstName(submission: MonthlySubmissionItem): string {
  return submission.employee.name.trim().split(/\s+/)[0] || "employee";
}

function kpiGroups(kpis: KpiDetail[]): ParameterGroup<KpiDetail>[] {
  if (!hasKpiParameters(kpis)) return [{ key: "_all", title: "KPIs", units: kpis }];
  return groupKpisByParameter(kpis).map((g) => ({
    key: g.parameter ?? "_none",
    title: g.parameter ?? "Other",
    note: `Weight ${formatWeight(g.weight)}`,
    units: g.items,
  }));
}

/** KPIs, one parameter per screen, each KPI comparing the employee's level and reason with the manager's. */
export function KpiTab({
  submission,
  draft,
  readOnly,
  target,
  afterLast,
}: {
  submission: MonthlySubmissionItem;
  draft: ManagerReviewDraftApi;
  readOnly: boolean;
  target: Target;
  afterLast?: Nav;
}) {
  const selfKpi = new Map(submission.kpi_ratings.map((r) => [r.kpi_id, r]));
  const withParameters = hasKpiParameters(submission.kpi_details);
  return (
    <ParameterScreens
      target={target}
      groups={kpiGroups(submission.kpi_details)}
      keyOf={(kpi) => kpi.id}
      isDone={(kpi) => isExplained(draft.fields.kpi[kpi.id], draft.fields.kpiComments[kpi.id], MANAGER_KPI_COMMENT_REQUIRED_ABOVE)}
      label="KPI"
      afterLast={afterLast}
      render={(group) => [
        ...group.units.map((kpi) => (
          <SideBySideRow
            key={kpi.id}
            domId={explainedRowDomId("kpi", kpi.id)}
            title={kpi.kpi_name}
            meta={withParameters ? null : `Weight ${formatWeight(kpi.weightage)}`}
            detail={kpi.evaluation_criteria}
            selfRating={selfKpi.get(kpi.id)?.rating ?? null}
            selfComment={selfKpi.get(kpi.id)?.comment}
            managerRating={draft.fields.kpi[kpi.id] ?? null}
            managerComment={draft.fields.kpiComments[kpi.id] ?? ""}
            onRate={(v) => draft.rateKpi(kpi.id, v)}
            onComment={(c) => draft.commentKpi(kpi.id, c)}
            disabled={readOnly}
            commentRequiredAbove={MANAGER_KPI_COMMENT_REQUIRED_ABOVE}
            employeeFirstName={employeeFirstName(submission)}
          />
        )),
        // The employee's overall comment on this parameter beside the manager's own (shared with the co-managers).
        withParameters && group.units[0]?.parameter ? (
          <ParameterCommentField
            key={`parameter:${group.title}`}
            parameter={group.title}
            value={draft.fields.parameterComments[group.title] ?? ""}
            onChange={(comment) => draft.commentParameter(group.title, comment)}
            disabled={readOnly}
            employeeComment={submission.parameter_comments?.[group.title] ?? ""}
            employeeFirstName={employeeFirstName(submission)}
          />
        ) : null,
      ]}
    />
  );
}

/** Webknot values, one card per theme: the employee's one answer for the theme beside the manager's one answer, which
 *  is saved onto every value in the theme (so the backend still gets a rating and reason per value). */
export function ValuesTab({
  submission,
  draft,
  readOnly,
  target,
  beforeFirst,
  afterLast,
}: {
  submission: MonthlySubmissionItem;
  draft: ManagerReviewDraftApi;
  readOnly: boolean;
  target: Target;
  beforeFirst?: Nav;
  afterLast?: Nav;
}) {
  const themes = ratedValueThemes(submission);
  if (themes.length === 0) return <p className="text-sm text-wt-text-muted">The employee rated no values.</p>;
  const selfEntries: ValueEntry[] = submission.value_ratings.map((r) => ({ value_id: r.value_id, rating: r.rating, comment: r.comment ?? "" }));
  return (
    <ThemeCards
      target={target}
      themes={themes}
      keyOf={(theme) => theme.id}
      titleOf={(theme) => theme.title}
      domIdOf={(theme) => explainedRowDomId("value", theme.id)}
      isDone={(theme) => {
        const mine = themeAnswer(theme, managerValueEntries(draft, theme));
        return isExplained(mine.rating, mine.comment);
      }}
      beforeFirst={beforeFirst}
      afterLast={afterLast}
      render={(theme) => {
        const self = themeAnswer(theme, selfEntries);
        const mine = themeAnswer(theme, managerValueEntries(draft, theme));
        const ids = theme.values.map((v) => v.id);
        return (
          <SideBySideRow
            domId={explainedRowDomId("value", theme.id)}
            title={theme.title}
            meta={`One rating and one reason for all ${ids.length} ${ids.length === 1 ? "value" : "values"} below.`}
            selfRating={self.rating}
            selfComment={self.comment}
            managerRating={mine.rating}
            managerComment={mine.comment}
            onRate={(rating) => ids.forEach((id) => draft.rateValue(id, rating))}
            onComment={(comment) => ids.forEach((id) => draft.commentValue(id, comment))}
            disabled={readOnly}
            employeeFirstName={employeeFirstName(submission)}
          >
            <ul className="mb-3 space-y-1.5 rounded-xl bg-wt-surface-2/60 px-4 py-3" aria-label={`Values in ${theme.title}`}>
              {theme.values.map((value) => (
                <li key={value.id} className="flex gap-2 text-sm text-wt-text">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--wt-brand)]" />
                  {value.title}
                </li>
              ))}
            </ul>
          </SideBySideRow>
        );
      }}
    />
  );
}

export function NotesTab({ submission }: { submission: MonthlySubmissionItem }) {
  const certName = (id: number) => submission.certification_details.find((c) => c.id === id)?.name ?? `Certification #${id}`;
  return (
    <div className="space-y-4">
      {submission.certifications.length > 0 || submission.recognitions_count > 0 ? (
        <section className="rounded-xl border border-wt-border bg-wt-surface-1 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-wt-text-faint">Certifications &amp; recognition</h3>
          <ul className="mt-2 space-y-1 text-sm text-wt-text-muted">
            {submission.certifications.map((c) => (
              <li key={c.certification_id}>{certName(c.certification_id)}{c.proof ? ` — ${c.proof}` : ""}</li>
            ))}
            {submission.recognitions?.length
              ? submission.recognitions.map((r) => (
                  <li key={r.type}>
                    {recognitionLabel(r.type)}
                    {r.note ? ` — ${r.note}` : ""}
                  </li>
                ))
              : submission.recognitions_count > 0
                ? <li>{submission.recognitions_count} recognition(s) this month</li>
                : null}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
