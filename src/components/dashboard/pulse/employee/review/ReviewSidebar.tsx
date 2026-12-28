"use client";

import { ArrowRight, Check } from "lucide-react";

import { SaveIndicator } from "@/components/dashboard/pulse/employee/review/ReviewHero";
import { REVIEW_STEPS, type ReviewProgress, type ReviewStepId } from "@/components/dashboard/pulse/employee/review/reviewModel";
import type { SaveState } from "@/components/dashboard/pulse/employee/review/useReviewForm";
import { ProgressBar } from "@/components/dashboard/pulse/shared/ProgressBar";
import { SubmissionChecklist } from "@/components/dashboard/pulse/SubmissionChecklist";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChecklistGroup, ChecklistItem } from "@/utils/pulseChecklist";
import { formatMonthLabel } from "@/utils/pulseMonth";

/** The checklist words some gaps as nouns ("rating and comment") and some as phrases ("needs proof", "pick at least one"). */
function needsPhrase(what: string): string {
  const text = /^(needs?|pick|choose|add)\b/i.test(what) ? what : `needs ${what}`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * The self review's journey panel on wide screens: which month, autosave, overall progress, the four steps as a
 * vertical list, what is still missing (each line jumps to it), and Submit once everything is in.
 */
export function ReviewSidebar({
  month,
  active,
  progress,
  saveState,
  submitting,
  onSelect,
  onJump,
  onSubmit,
  onContinue,
}: {
  month: string;
  active: ReviewStepId;
  progress: ReviewProgress;
  saveState: SaveState;
  submitting: boolean;
  onSelect: (step: ReviewStepId) => void;
  onJump: (group: ChecklistGroup, item: ChecklistItem) => void;
  onSubmit: () => void;
  /** Open the first thing still missing. */
  onContinue: () => void;
}) {
  const { done, total } = progress.overall;
  // "Name (what is missing)" for the first open item: the same wording the checklist uses.
  const next = progress.canSubmit ? null : progress.missing[0];
  const nextName = next?.replace(/\s*\([^)]*\)\s*$/, "") ?? "";
  const nextWhat = next?.match(/\(([^)]*)\)\s*$/)?.[1] ?? "";
  return (
    <aside className="sticky top-5 flex max-h-[calc(100dvh-6rem)] flex-col gap-4" aria-label="Your review">
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-wt-text">{formatMonthLabel(month)}</h2>
          <SaveIndicator state={saveState} />
        </div>
        <ProgressBar done={done} total={total} label="Your review" className="mt-2" />
        <p className="mt-1 text-xs tabular-nums text-wt-text-muted">{done} of {total} answers done</p>
      </div>

      {next ? (
        <Button type="button" variant="outline" onClick={onContinue} className="h-auto w-full justify-between gap-2 whitespace-normal py-2 text-left">
          <span className="min-w-0">
            <span className="block text-xs font-normal text-wt-text-muted">Continue with</span>
            <span className="line-clamp-2 block [overflow-wrap:anywhere]">{nextName}</span>
            {nextWhat ? <span className="block text-xs font-normal text-wt-warning">{needsPhrase(nextWhat)}</span> : null}
          </span>
          <ArrowRight aria-hidden />
        </Button>
      ) : null}

      <nav aria-label="Review steps">
        <ol className="space-y-0.5">
          {REVIEW_STEPS.map((step, i) => {
            const p = progress[step.id];
            const complete = p.total > 0 ? p.done >= p.total : step.id === "submit" ? progress.canSubmit : true;
            const isActive = step.id === active;
            return (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => onSelect(step.id)}
                  aria-current={isActive ? "step" : undefined}
                  className={cn(
                    "flex w-full items-center cursor-pointer gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors",
                    isActive ? "bg-wt-brand-soft" : "hover:bg-wt-surface-2"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                      complete ? "bg-wt-success-soft text-wt-success" : isActive ? "bg-wt-brand text-wt-brand-text" : "bg-wt-surface-3 text-wt-text-muted"
                    )}
                  >
                    {complete ? <Check className="size-3" strokeWidth={3} aria-hidden /> : i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-sm font-medium", isActive ? "text-wt-brand" : "text-wt-text")}>{step.title}</span>
                    <span className="line-clamp-2 block text-xs text-wt-text-muted">{step.hint}</span>
                  </span>
                  {p.total > 1 ? <span className="text-xs tabular-nums text-wt-text-muted">{p.done}/{p.total}</span> : null}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {progress.canSubmit ? (
        <Button type="button" onClick={onSubmit} disabled={submitting} className="w-full">
          {submitting ? "Submitting…" : "Submit self review"}
        </Button>
      ) : (
        <SubmissionChecklist groups={progress.checklist} onSelect={onJump} className="min-h-0 overflow-y-auto border-t border-wt-border pr-1 pt-3" />
      )}
    </aside>
  );
}
