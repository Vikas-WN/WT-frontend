"use client";

import { KpiReadSection, Section, ValueReadSection, type ReadKpiGroup, type ReasonShown } from "@/components/dashboard/pulse/shared/ReadThroughParts";
import { chosenManagerIdsFromOptions, parameterCommentOf, type ReviewContext } from "@/components/dashboard/pulse/employee/review/reviewModel";
import { PULSE_COPY } from "@/constants/pulseCopy";
import type { ReviewFormApi } from "@/components/dashboard/pulse/employee/review/useReviewForm";
import { recognitionLabel } from "@/constants/pulseRecognitions";
import { selfCommentRequired } from "@/utils/pulseChecklist";
import { groupKpisByParameter } from "@/utils/kpiParameters";
import { safeHttpUrl } from "@/utils/ratingsComparison";
import { groupValuesIntoThemes, themeAnswer } from "@/utils/valueThemes";

export type EditTarget = "kpi" | "value" | "work";

// Required reasons always show; an optional one (at Meets Expectations) shows when the person wrote it.
const SELF_REASON_SHOWN: ReasonShown = (rating, reason) => selfCommentRequired(rating) || reason.trim().length > 0;

/**
 * The last step before sending: everything the person entered, in one place, as their managers will see it, with an
 * Edit link on every line that opens it. Levels are names; nothing here is a score.
 */
export function ReadThrough({ api, ctx, onEdit }: { api: ReviewFormApi; ctx: ReviewContext; onEdit: (kind: EditTarget, key?: number) => void }) {
  const { form } = api;
  const chosenProjects = ctx.projectRows.filter((p) => form.project_codes.includes(p.code));
  const chosenManagers = chosenManagerIdsFromOptions(form, ctx);
  const managerNames = (ctx.managerOptions ?? []).filter((m) => chosenManagers.includes(m.id)).map((m) => m.name);
  const chosenReviewer = ctx.reviewerOptions?.find((r) => r.id === form.reviewer_id);
  const goesTo = ctx.reviewerOptions !== null ? (chosenReviewer ? [chosenReviewer.name] : []) : managerNames;

  const kpiOf = (id: number) => form.kpi_ratings.find((r) => r.kpi_id === id);
  const kpiGroups = groupKpisByParameter(ctx.kpiRows);
  const readGroups: ReadKpiGroup[] = kpiGroups.map((group) => ({
    key: group.parameter ?? "_all",
    parameter: group.parameter,
    weight: group.weight,
    lines: group.items.map((kpi) => ({ id: kpi.id, title: kpi.kpi_name, rating: kpiOf(kpi.id)?.rating ?? null, reason: kpiOf(kpi.id)?.comment ?? "" })),
    overall: group.parameter ? parameterCommentOf(form, group.parameter) : undefined,
  }));
  const themes = groupValuesIntoThemes(ctx.valueRows);
  const themeAnswers = themes.map((t) => themeAnswer(t, form.value_ratings));
  const recognitions = form.recognitions ?? [];

  return (
    <div className="space-y-4">
      <div className="px-1">
        <h2 className="text-lg font-semibold tracking-[-0.01em] text-wt-text">Read it through, then send</h2>
        <p className="mt-1 text-sm leading-relaxed text-wt-text-muted">
          This is what goes to {ctx.reviewerOptions !== null ? "your reviewer" : "your managers"}. Use Edit on any line to change it. Nothing here shows a score.
        </p>
      </div>

      <Section title="Projects" onEdit={() => onEdit("work")}>
        <div className="flex flex-wrap gap-2 px-4 pb-4 sm:px-5">
          {chosenProjects.length ? (
            chosenProjects.map((p) => (
              <span key={p.code} className="rounded-full border border-wt-border bg-wt-surface-2 px-3 py-1 text-xs font-semibold text-wt-text">
                {p.name}
              </span>
            ))
          ) : (
            <span className="text-sm text-wt-text-muted">{ctx.projectRows.length ? "No project picked." : "You're not on a project right now."}</span>
          )}
        </div>
        {goesTo.length ? (
          <p className="border-t border-wt-border bg-wt-surface-2/60 px-4 py-2.5 text-xs text-wt-text-muted sm:px-5">
            Goes to <span className="font-medium text-wt-text">{goesTo.join(", ")}</span>
            {ctx.reviewerOptions === null ? PULSE_COPY.goesToManagers(goesTo.length) : ", the HR or Admin reviewer you chose."}
          </p>
        ) : null}
      </Section>

      <KpiReadSection groups={readGroups} reasonShown={SELF_REASON_SHOWN} onEdit={(id) => onEdit("kpi", id)} />

      <ValueReadSection
        lines={themes.map((theme, i) => ({ id: theme.id, title: theme.title, rating: themeAnswers[i].rating, reason: themeAnswers[i].comment }))}
        reasonShown={SELF_REASON_SHOWN}
        onEdit={(id) => onEdit("value", id)}
      />

      <Section title="Certifications & recognitions" onEdit={() => onEdit("work")}>
        <div className="space-y-3 px-4 pb-4 text-sm sm:px-5">
          {form.certifications.length ? (
            form.certifications.map((c) => {
              const name = ctx.certRows.find((r) => r.id === c.certification_id)?.name ?? `Certification #${c.certification_id}`;
              const href = safeHttpUrl(c.proof ?? "");
              return (
                <div key={c.certification_id}>
                  <p className="font-semibold text-wt-text">{name}</p>
                  <p className="mt-0.5 break-words text-wt-text-muted">
                    {c.proof?.trim() ? (
                      <>
                        Proof:{" "}
                        {href ? (
                          <a href={href} target="_blank" rel="noopener noreferrer" className="text-[var(--wt-brand)] hover:underline">
                            {c.proof.trim()}
                          </a>
                        ) : (
                          c.proof.trim()
                        )}
                      </>
                    ) : (
                      <span className="font-medium text-amber-700 dark:text-amber-400">Proof missing</span>
                    )}
                  </p>
                </div>
              );
            })
          ) : (
            <p className="text-wt-text-muted">No certifications claimed.</p>
          )}
          <div>
            <p className="mb-1.5 text-xs font-semibold text-wt-text-muted">Recognitions received</p>
            {recognitions.length ? (
              <div className="flex flex-wrap gap-2">
                {recognitions.map((r) => (
                  <span key={r.type} className="rounded-full border border-wt-border bg-wt-surface-2 px-3 py-1 text-xs font-semibold text-wt-text">
                    {recognitionLabel(r.type)}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-wt-text-muted">None this month.</p>
            )}
          </div>
        </div>
      </Section>
    </div>
  );
}
