"use client";

import { ArrowRight, Check, ChevronRight, Send } from "lucide-react";

import { SaveIndicator } from "@/components/dashboard/pulse/employee/review/ReviewHero";
import { REVIEW_STEPS, type ReviewProgress, type ReviewStepId } from "@/components/dashboard/pulse/employee/review/reviewModel";
import type { SaveState } from "@/components/dashboard/pulse/employee/review/useReviewForm";
import { ScoreRing } from "@/components/dashboard/pulse/shared/ScoreRing";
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
  const pct = total === 0 ? 100 : Math.round((done / total) * 100);
  return (
    <aside className="sticky top-4 flex max-h-[calc(100dvh-6rem)] flex-col gap-4 rounded-2xl border border-wt-border bg-wt-surface-1 p-4" aria-label="Your review">
      <div className="flex items-center gap-3">
        <ScoreRing percent={pct} size={56} stroke={5} tone={progress.canSubmit ? "success" : "brand"} label={`${pct}% complete`}>
          <span className="text-xs font-bold tabular-nums text-wt-text">{pct}%</span>
        </ScoreRing>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-wt-text-faint">Self review</p>
          <h2 className="text-base font-semibold leading-tight text-wt-text">{formatMonthLabel(month)}</h2>
          <SaveIndicator state={saveState} />
        </div>
      </div>

      {next ? (
        <button
          type="button"
          onClick={onContinue}
          className="flex w-full flex-col items-start gap-0.5 rounded-xl bg-[var(--wt-brand)] px-3.5 py-3 text-left text-[var(--wt-brand-text)] transition-colors hover:bg-[var(--wt-brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50 focus-visible:ring-offset-2"
        >
          <span className="text-[11px] font-semibold uppercase tracking-wide opacity-85">Continue where you left off</span>
          <span className="flex w-full items-center justify-between gap-2 text-sm font-semibold">
            <span className="line-clamp-2 min-w-0 [overflow-wrap:anywhere]">{nextName}</span>
            <ArrowRight className="size-4 shrink-0" aria-hidden />
          </span>
          {nextWhat ? <span className="text-xs opacity-90">{needsPhrase(nextWhat)}</span> : null}
        </button>
      ) : null}

      <nav aria-label="Review steps">
        <ol className="space-y-1">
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
                    "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors",
                    isActive ? "bg-[var(--wt-brand-soft)]" : "hover:bg-wt-surface-2"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                      complete ? "bg-emerald-500 text-white" : isActive ? "bg-[var(--wt-brand)] text-[var(--wt-brand-text)]" : "bg-wt-surface-3 text-wt-text-muted"
                    )}
                  >
                    {complete ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-sm font-medium", isActive ? "text-wt-text" : "text-wt-text-muted")}>{step.title}</span>
                    <span className="line-clamp-2 block text-[11px] leading-snug text-wt-text-faint">{step.hint}</span>
                  </span>
                  {p.total > 1 ? <span className="text-[11px] tabular-nums text-wt-text-muted">{p.done}/{p.total}</span> : null}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {progress.canSubmit ? (
        <Button type="button" variant="brand" onClick={onSubmit} disabled={submitting} className="w-full">
          <Send className="size-4" /> {submitting ? "Submitting…" : "Submit self review"}
        </Button>
      ) : (
        <div className="flex min-h-0 flex-col">
          <SubmissionChecklist groups={progress.checklist} onSelect={onJump} className="min-h-0 overflow-y-auto rounded-xl border-wt-border p-3 text-xs" />
          <p className="mt-2 flex items-center gap-1 text-[11px] text-wt-text-faint">
            <ChevronRight className="size-3" aria-hidden /> Click a line to go straight to it.
          </p>
        </div>
      )}
    </aside>
  );
}
