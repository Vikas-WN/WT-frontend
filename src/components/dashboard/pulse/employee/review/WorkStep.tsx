"use client";

import type { ReactNode } from "react";

import { ROWS_PANE_CLASS } from "@/components/dashboard/pulse/shared/choiceStyle";
import { Skeleton } from "@/components/ui/skeleton";
import { RecognitionPicker } from "@/components/dashboard/pulse/employee/review/RecognitionPicker";
import { CertificationPicker } from "@/components/dashboard/pulse/employee/review/CertificationPicker";
import { MAX_PROJECTS, chosenManagerIdsFromOptions, type ReviewContext } from "@/components/dashboard/pulse/employee/review/reviewModel";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { PulseSearchMultiSelect } from "@/components/dashboard/pulse/shared/PulseSearchMultiSelect";
import type { ReviewFormApi } from "@/components/dashboard/pulse/employee/review/useReviewForm";
import { PULSE_COPY } from "@/constants/pulseCopy";

/** One part of the step: what to fill in, how much is chosen, and why it matters. */
function WorkSection({ title, meta, description, children }: { title: string; meta?: string; description: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="px-4 py-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 className="text-sm font-semibold text-wt-text">{title}</h3>
        {meta ? <span className="text-xs tabular-nums text-wt-text-muted">{meta}</span> : null}
      </div>
      <p className="mb-2.5 mt-0.5 max-w-[84ch] text-sm text-wt-text-muted">{description}</p>
      {children}
    </section>
  );
}

/** Step 1: what the month was about: the projects worked on, then certifications earned, then recognitions received.
 *  One section under another, full width, so a short section (no projects) never sits beside a long one. */
export function WorkStep({
  api,
  ctx,
  projectsLoading,
}: {
  api: ReviewFormApi;
  ctx: ReviewContext;
  projectsLoading: boolean;
}) {
  const { form, actions } = api;
  const selected = form.project_codes.filter((c) => ctx.projectRows.some((p) => p.code === c));
  const hasProjects = ctx.projectRows.length > 0;
  // Managers' own reviews go to the HR/Admin they pick on the last step, so only employees choose managers here.
  const managerOptions = ctx.reviewerOptions === null ? (ctx.managerOptions ?? []) : [];
  const chosenManagers = chosenManagerIdsFromOptions(form, ctx);
  const managersFailed = ctx.reviewerOptions === null && Boolean(ctx.managerOptionsFailed);

  return (
    <div className={ROWS_PANE_CLASS}>
      <WorkSection
        title="Projects you worked on"
        meta={hasProjects ? `${selected.length} of up to ${MAX_PROJECTS} chosen` : undefined}
        description={ctx.reviewerOptions !== null ? PULSE_COPY.reviewerIntro : PULSE_COPY.projectsIntroAllProjects(MAX_PROJECTS)}
      >
        {projectsLoading ? (
          <Skeleton className="h-[var(--wt-control)] w-full" />
        ) : !hasProjects ? (
          <p className="text-sm text-wt-text-muted">There are no active projects to pick from yet.</p>
        ) : (
          <PulseSearchMultiSelect
            options={ctx.projectRows.map((p) => ({ value: p.code, label: p.name, hint: p.code }))}
            value={selected}
            onChange={actions.setProjects}
            max={MAX_PROJECTS}
            label={PULSE_COPY.projectsFieldLabel}
            placeholder={PULSE_COPY.projectsPlaceholder}
            emptyText={PULSE_COPY.projectsNoMatch}
          />
        )}
      </WorkSection>

      {!projectsLoading && managersFailed ? (
        <WorkSection title={PULSE_COPY.reviewersTitle} description={PULSE_COPY.reviewersChooseHint}>
          <LoadFailed variant="inline" what={PULSE_COPY.reviewersLoadFailed} onRetry={() => ctx.onRetryManagerOptions?.()} />
        </WorkSection>
      ) : null}
      {!projectsLoading && managerOptions.length > 0 ? (
        <WorkSection title={PULSE_COPY.reviewersTitle} meta={PULSE_COPY.reviewersChosen(chosenManagers.length)} description={PULSE_COPY.reviewersChooseHint}>
          <PulseSearchMultiSelect
            options={managerOptions.map((m) => ({ value: String(m.id), label: m.name, hint: m.emp_id ?? m.email }))}
            value={chosenManagers.map(String)}
            onChange={(ids) => actions.setManagers(ids.map(Number))}
            label={PULSE_COPY.reviewersTitle}
            placeholder={PULSE_COPY.reviewersPlaceholder}
            emptyText={PULSE_COPY.reviewersNoMatch}
          />
          {chosenManagers.length === 0 ? (
            <p role="alert" className="mt-2 text-xs font-medium text-wt-warning">{PULSE_COPY.reviewersNone}</p>
          ) : null}
        </WorkSection>
      ) : null}

      <WorkSection
        title="Certifications"
        meta={form.certifications.length ? `${form.certifications.length} added` : "Optional"}
        description="Each one adds bonus points to your score and needs proof (a link or a note) before you can submit."
      >
        {ctx.certRows.length === 0 ? (
          <p className="text-sm text-wt-text-muted">No certifications in the catalog yet.</p>
        ) : (
            <CertificationPicker
              catalog={ctx.certRows}
              selected={form.certifications.map((c) => c.certification_id)}
              proofOf={(id) => form.certifications.find((c) => c.certification_id === id)?.proof ?? ""}
              onChange={actions.setCertifications}
              onProof={actions.setCertificationProof}
            />
        )}
      </WorkSection>

      <WorkSection
        title="Recognitions received"
        meta={(form.recognitions ?? []).length ? `${(form.recognitions ?? []).length} picked` : "Optional"}
        description="Pick every one you received this month. Each adds to your recognition bonus."
      >
        <RecognitionPicker
          value={form.recognitions ?? []}
          onChange={(recognitions) => actions.patch({ recognitions, recognitions_count: recognitions.length })}
        />
      </WorkSection>
    </div>
  );
}
