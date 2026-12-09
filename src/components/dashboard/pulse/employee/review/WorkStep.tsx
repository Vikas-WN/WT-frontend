"use client";

import { Award, Check, FolderKanban, Info, Sparkles } from "lucide-react";

import { ContentCard } from "@/components/dashboard/ui/ContentCard";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { RecognitionPicker } from "@/components/dashboard/pulse/employee/review/RecognitionPicker";
import { CertificationPicker } from "@/components/dashboard/pulse/employee/review/CertificationPicker";
import { MAX_PROJECTS, chosenManagerIds, managerChoices, type ReviewContext } from "@/components/dashboard/pulse/employee/review/reviewModel";
import type { ReviewFormApi } from "@/components/dashboard/pulse/employee/review/useReviewForm";
import { PULSE_COPY } from "@/constants/pulseCopy";
import { cn } from "@/lib/utils";

function Tile({
  selected,
  disabled,
  onClick,
  title,
  meta,
}: {
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
  title: string;
  meta?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-[border-color,background-color,transform] duration-150 active:scale-[0.99] motion-reduce:transition-none",
        selected
          ? "border-[var(--wt-brand)] bg-[var(--wt-brand-soft)]"
          : "border-wt-border bg-wt-surface-1 hover:border-[var(--wt-brand)]/40 hover:bg-wt-surface-2/60",
        disabled && "cursor-not-allowed opacity-50"
      )}
    >
      <span
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-md border",
          selected ? "border-[var(--wt-brand)] bg-[var(--wt-brand)] text-[var(--wt-brand-text)]" : "border-wt-border-md bg-wt-surface-1"
        )}
      >
        {selected ? <Check className="size-3.5" aria-hidden /> : null}
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-sm font-medium leading-snug text-wt-text [overflow-wrap:anywhere]" title={title}>{title}</span>
        {meta ? <span className="mt-0.5 line-clamp-2 text-xs text-wt-text-faint" title={meta}>{meta}</span> : null}
      </span>
    </button>
  );
}

/** Step 1 — what the month was about: the projects worked on, then certifications earned, then recognitions received.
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
  const choices = ctx.reviewerOptions === null ? managerChoices(form, ctx) : [];
  const chosenManagers = chosenManagerIds(form, ctx);

  return (
    <div className="space-y-4">
      <ContentCard
        icon={FolderKanban}
        title="Projects you worked on"
        meta={hasProjects ? `${selected.length} of up to ${MAX_PROJECTS} chosen` : undefined}
        description={
          ctx.reviewerOptions !== null
            ? PULSE_COPY.reviewerIntro
            : PULSE_COPY.projectsIntro(MAX_PROJECTS)
        }
      >
        {projectsLoading ? (
          <SectionLoading label="" />
        ) : !hasProjects ? (
          <EmptyState variant="inline" icon={<Info aria-hidden />} title="No active projects." description="You're not on a project right now, so there's nothing to pick here." />
        ) : (
          <div className="@container">
            <div className="grid grid-cols-1 gap-2 @md:grid-cols-2 @5xl:grid-cols-3">
              {ctx.projectRows.map((p) => (
                <Tile
                  key={p.code}
                  selected={selected.includes(p.code)}
                  disabled={!selected.includes(p.code) && selected.length >= MAX_PROJECTS}
                  onClick={() => actions.toggleProject(p.code)}
                  title={p.name}
                  meta={p.managers.length ? PULSE_COPY.projectManagersMeta(p.managers.map((m) => m.name).join(", ")) : PULSE_COPY.noProjectManager}
                />
              ))}
            </div>
          </div>
        )}
        {choices.length > 0 ? (
          <section aria-labelledby="pulse-reviewers-title" className="mt-5 border-t border-wt-border pt-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h3 id="pulse-reviewers-title" className="text-sm font-semibold text-wt-text">{PULSE_COPY.reviewersTitle}</h3>
              <span className="text-xs tabular-nums text-wt-text-muted">{chosenManagers.length} of {choices.length} chosen</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-wt-text-muted">{PULSE_COPY.reviewersHint}</p>
            <div className="@container mt-3">
              <div className="grid grid-cols-1 gap-2 @md:grid-cols-2 @5xl:grid-cols-3">
                {choices.map(({ manager, projects }) => (
                  <Tile
                    key={manager.id}
                    selected={chosenManagers.includes(manager.id)}
                    onClick={() => actions.toggleManager(manager.id)}
                    title={manager.name}
                    meta={PULSE_COPY.reviewerManagesMeta(projects.join(", "))}
                  />
                ))}
              </div>
            </div>
            {chosenManagers.length === 0 ? (
              <p role="alert" className="mt-2 text-xs font-medium text-amber-700 dark:text-amber-400">{PULSE_COPY.reviewersNone}</p>
            ) : null}
          </section>
        ) : null}
      </ContentCard>

      <ContentCard
        icon={Award}
        title="Certifications"
        meta={form.certifications.length ? `${form.certifications.length} added` : "Optional"}
        description="Each one adds bonus points to your score and needs proof (a link or a note) before you can submit."
      >
        {ctx.certRows.length === 0 ? (
          <p className="text-sm text-wt-text-muted">No certifications in the catalog yet.</p>
        ) : (
          <div className="max-w-3xl">
            <CertificationPicker
              catalog={ctx.certRows}
              selected={form.certifications.map((c) => c.certification_id)}
              proofOf={(id) => form.certifications.find((c) => c.certification_id === id)?.proof ?? ""}
              onChange={actions.setCertifications}
              onProof={actions.setCertificationProof}
            />
          </div>
        )}
      </ContentCard>

      <ContentCard
        icon={Sparkles}
        iconClassName="bg-amber-500/10 text-amber-500"
        title="Recognitions received"
        meta={(form.recognitions ?? []).length ? `${(form.recognitions ?? []).length} picked` : "Optional"}
        description="Pick every one you received this month. Each adds to your recognition bonus."
      >
        <RecognitionPicker
          value={form.recognitions ?? []}
          onChange={(recognitions) => actions.patch({ recognitions, recognitions_count: recognitions.length })}
        />
      </ContentCard>
    </div>
  );
}
