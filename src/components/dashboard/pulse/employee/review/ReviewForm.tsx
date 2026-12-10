"use client";

import { useState } from "react";
import { AlertTriangle, ChevronLeft, ChevronRight, Send } from "lucide-react";

import { KpiStep } from "@/components/dashboard/pulse/employee/review/KpiStep";
import { StepRail } from "@/components/dashboard/pulse/employee/review/StepRail";
import { SubmitStep } from "@/components/dashboard/pulse/employee/review/SubmitStep";
import { ValuesStep } from "@/components/dashboard/pulse/employee/review/ValuesStep";
import { WorkStep } from "@/components/dashboard/pulse/employee/review/WorkStep";
import { REVIEW_STEPS, type ReviewContext, type ReviewStepId } from "@/components/dashboard/pulse/employee/review/reviewModel";
import { useReviewForm } from "@/components/dashboard/pulse/employee/review/useReviewForm";
import { ReviewHero } from "@/components/dashboard/pulse/employee/review/ReviewHero";
import { PathToPromotionAside } from "@/components/dashboard/pulse/employee/promotion/PathToPromotionAside";
import { PathToPromotionCard } from "@/components/dashboard/pulse/employee/promotion/PathToPromotionCard";
import { ReviewSidebar } from "@/components/dashboard/pulse/employee/review/ReviewSidebar";
import { SubmissionChecklist } from "@/components/dashboard/pulse/SubmissionChecklist";
import { PULSE_COPY } from "@/constants/pulseCopy";
import { Button } from "@/components/ui/button";
import type { ChecklistGroup, ChecklistItem } from "@/utils/pulseChecklist";
import type { MonthlySubmissionItem } from "@/types/kpi";

function RevisionNotice({ submission }: { submission: MonthlySubmissionItem }) {
  const byHr = submission.admin_review?.action === "REJECT";
  const comment = (byHr ? submission.admin_review?.comments : submission.manager_review?.comments) || "Update your review and resubmit.";
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 sm:p-5">
      <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
      <div>
        <p className="text-sm font-semibold text-wt-text">{byHr ? "HR sent this back for changes" : "Sent back for changes"}</p>
        <p className="mt-1 text-sm text-wt-text-muted">{comment}</p>
      </div>
    </div>
  );
}

/** Another tab or device saved newer work on this review. Saving is paused here so that work is never overwritten. */
function ConflictNotice({ onReload }: { onReload: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 sm:p-5">
      <AlertTriangle className="size-5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-wt-text">This review was changed somewhere else</p>
        <p className="mt-1 text-sm text-wt-text-muted">
          Another tab or device saved newer answers, so changes here are paused to avoid overwriting them. Reload to continue from the latest version.
          What you typed on this screen since then won&apos;t be kept.
        </p>
      </div>
      <Button type="button" variant="brand" size="sm" onClick={onReload}>
        Reload latest
      </Button>
    </div>
  );
}

/** The monthly self-review: step rail + one step at a time, with the
 *  progress header and the Back / Next / Submit bar always in view. */
export function ReviewForm({
  initial,
  ctx,
  projectsLoading,
  needsRevision,
  onSubmitted,
  onReload,
}: {
  initial: MonthlySubmissionItem;
  ctx: ReviewContext;
  projectsLoading: boolean;
  needsRevision: boolean;
  onSubmitted: () => void;
  /** Fetch the latest saved draft and start from it (used when another tab or device saved newer work). */
  onReload: () => void;
}) {
  const api = useReviewForm(initial, ctx, onSubmitted);
  const [step, setStep] = useState<ReviewStepId>("work");
  // A request from "What's left" to open one KPI or value; cleared as soon as the person moves on by themselves.
  const [target, setTarget] = useState<{
    step: ReviewStepId;
    key: number;
    nonce: number;
  } | null>(null);
  const selectStep = (next: ReviewStepId) => {
    setTarget(null);
    setStep(next);
  };
  const index = REVIEW_STEPS.findIndex((s) => s.id === step);
  const isLast = index === REVIEW_STEPS.length - 1;
  const { progress } = api;

  const goTo = (offset: number) => selectStep(REVIEW_STEPS[Math.min(REVIEW_STEPS.length - 1, Math.max(0, index + offset))].id);
  // Open whatever a "What's left" line points at: its step, and for a KPI or value the item itself.
  const jumpTo = (group: ChecklistGroup, item: ChecklistItem) => {
    const [kind, rawId] = item.key.split(":");
    const stepId = REVIEW_STEPS[group.step ?? 0]?.id ?? "work";
    // An overall parameter comment opens that parameter's screen (via its first KPI) — the comment is at its end.
    if (kind === "parameter") {
      const name = item.key.slice(item.key.indexOf(":") + 1);
      const first = ctx.kpiRows.find((k) => (k.parameter ?? "").trim() === name);
      setTarget(first ? { step: "kpis", key: first.id, nonce: (target?.nonce ?? 0) + 1 } : null);
      setStep("kpis");
      return;
    }
    const id = Number(rawId);
    setTarget(
      kind === "kpi" || kind === "value"
        ? {
            step: kind === "kpi" ? "kpis" : "values",
            key: id,
            nonce: (target?.nonce ?? 0) + 1,
          }
        : null,
    );
    setStep(stepId);
  };
  const jumpToNext = () => {
    for (const group of progress.checklist) {
      const item = group.items.find((i) => !i.done);
      if (item) return jumpTo(group, item);
    }
  };
  // "Edit" on a line of the read-through: open that step, and for a KPI or Webknot value the item itself.
  const editItem = (kind: "kpi" | "value" | "work", key?: number) => {
    if (kind === "work" || key == null) return selectStep("work");
    setTarget({ step: kind === "kpi" ? "kpis" : "values", key, nonce: (target?.nonce ?? 0) + 1 });
    setStep(kind === "kpi" ? "kpis" : "values");
  };
  const targetFor = (id: ReviewStepId) => (target && target.step === id ? { key: target.key, nonce: target.nonce } : null);
  // KPIs and Webknot values carry their own Back / Next (item by item), so the shared bar is only for the other two.
  const stepHasOwnNav = step === "kpis" || step === "values";
  // Path to Promotion is about the next band's KPIs, so it only sits beside the Work and KPI steps — not Webknot values
  // or the read-through, where it is unrelated and squeezes the form into a narrow middle column.
  const showPromotion = step === "work" || step === "kpis";

  return (
    <div
      className={
        // The three-column review — steps | form | Path to Promotion — on every laptop and desktop from 1200px (product
        // decision, 2026-12-10: the same look on Mac and Windows as on big screens; Windows at 125% scaling is ~1229px).
        // The side columns are slimmer on smaller screens so the form keeps its width. 1024–1199px (tablets in
        // landscape) is too narrow for three: form | Path to Promotion, with the steps above. Phones: the banner.
        showPromotion
          ? "grid grid-cols-1 min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_15rem] laptop:grid-cols-[13rem_minmax(0,1fr)_15rem] xl:grid-cols-[15rem_minmax(0,1fr)_18rem] xl:gap-5 2xl:grid-cols-[19rem_minmax(0,1fr)_24rem]"
          : "grid grid-cols-1 min-w-0 items-start gap-4 laptop:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)] xl:gap-5 2xl:grid-cols-[19rem_minmax(0,1fr)]"
      }
    >
      {/* Wide screens: the journey panel on the left replaces the header, stepper and "What's left" above the form. */}
      <div className="hidden laptop:block">
        <ReviewSidebar
          month={initial.month}
          active={step}
          progress={progress}
          saveState={api.saveState}
          submitting={api.submitting}
          onSelect={selectStep}
          onJump={jumpTo}
          onSubmit={api.actions.send}
          onContinue={jumpToNext}
        />
      </div>
      <div className="min-w-0 space-y-4">
        {api.conflict ? <ConflictNotice onReload={onReload} /> : null}
        {needsRevision ? <RevisionNotice submission={initial} /> : null}
        {/* Phones and tablets (below lg) have no room for the promotion column: the same content as a banner. */}
        {showPromotion ? <PathToPromotionCard className="lg:hidden" /> : null}

        <div className="space-y-4 laptop:hidden">
          <ReviewHero
            month={initial.month}
            done={progress.overall.done}
            total={progress.overall.total}
            missing={progress.missing}
            saveState={api.saveState}
            onJumpToNext={jumpToNext}
          />

          <StepRail active={step} progress={progress} onSelect={selectStep} />
        </div>

        {step !== "submit" && !progress.canSubmit ? (
          <details className="group rounded-xl border border-wt-border bg-wt-surface-1 laptop:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-2.5 text-sm font-medium text-wt-text [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 truncate">
                {PULSE_COPY.checklistTitle} <span className="font-normal text-wt-text-muted">· {progress.missing.length} to go</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-wt-text-muted transition-transform group-open:rotate-90" aria-hidden />
            </summary>
            <SubmissionChecklist groups={progress.checklist} onSelect={jumpTo} className="max-h-[50vh] overflow-y-auto rounded-t-none border-0 border-t p-4" />
          </details>
        ) : null}

        <div className="min-w-0 space-y-4">
          {step === "work" ? <WorkStep api={api} ctx={ctx} projectsLoading={projectsLoading} /> : null}
          {step === "kpis" ? <KpiStep api={api} ctx={ctx} onBack={() => goTo(-1)} onNext={() => goTo(1)} target={targetFor("kpis")} /> : null}
          {step === "values" ? <ValuesStep api={api} ctx={ctx} onBack={() => goTo(-1)} onNext={() => goTo(1)} target={targetFor("values")} /> : null}
          {step === "submit" ? <SubmitStep api={api} ctx={ctx} onJump={jumpTo} onEdit={editItem} /> : null}

          {stepHasOwnNav ? null : (
            <div className="flex items-center justify-between gap-3 border-t border-wt-border pt-4">
              {index > 0 ? (
                <Button type="button" variant="ghost" size="sm" onClick={() => goTo(-1)}>
                  <ChevronLeft className="size-4" /> Back
                </Button>
              ) : (
                <span aria-hidden />
              )}
              {isLast ? (
                <div className="flex min-w-0 items-center gap-3">
                  {!progress.canSubmit ? (
                    <span className="hidden truncate text-xs text-wt-text-muted sm:block">To do: {progress.missing.join(" · ")}</span>
                  ) : null}
                  <Button type="button" variant="brand" onClick={api.actions.send} disabled={api.submitting || !progress.canSubmit}>
                    <Send className="size-4" /> {api.submitting ? "Submitting…" : "Submit self review"}
                  </Button>
                </div>
              ) : (
                <Button type="button" variant="brand" size="sm" onClick={() => goTo(1)}>
                  Next <ChevronRight className="size-4" />
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
      {showPromotion ? <PathToPromotionAside /> : null}
    </div>
  );
}
