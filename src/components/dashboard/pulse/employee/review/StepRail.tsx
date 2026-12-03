"use client";

import { Check } from "lucide-react";

import { REVIEW_STEPS, type ReviewProgress, type ReviewStepId } from "@/components/dashboard/pulse/employee/review/reviewModel";
import { cn } from "@/lib/utils";

/** The four steps as one slim horizontal stepper with live completion; click any step to jump to it.
 *  Only the current step shows its name on small screens, so it never needs to scroll. */
export function StepRail({
  active,
  progress,
  onSelect,
}: {
  active: ReviewStepId;
  progress: ReviewProgress;
  onSelect: (step: ReviewStepId) => void;
}) {
  return (
    <nav aria-label="Review steps">
      <ol className="flex flex-wrap items-center gap-1.5">
        {REVIEW_STEPS.map((step, i) => {
          const p = progress[step.id];
          // A step with nothing to count is done only once the whole review can be sent (Read through & submit has no
          // items of its own unless a reviewer must be chosen, and used to show a tick at 0%).
          const complete = p.total > 0 ? p.done >= p.total : step.id === "submit" ? progress.canSubmit : true;
          const isActive = step.id === active;
          return (
            <li key={step.id} className={cn("flex items-center gap-1.5", i < REVIEW_STEPS.length - 1 && "flex-1")}>
              <button
                type="button"
                onClick={() => onSelect(step.id)}
                aria-current={isActive ? "step" : undefined}
                title={step.title}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50",
                  isActive ? "bg-[var(--wt-brand-soft)] text-wt-text" : "text-wt-text-muted hover:bg-wt-surface-2 hover:text-wt-text",
                  !isActive && "pr-1 sm:pr-3"
                )}
              >
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors",
                    complete ? "bg-emerald-500 text-white" : isActive ? "bg-[var(--wt-brand)] text-[var(--wt-brand-text)]" : "bg-wt-surface-3 text-wt-text-muted"
                  )}
                >
                  {complete ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : i + 1}
                </span>
                <span className={cn("whitespace-nowrap", !isActive && "hidden sm:inline")}>{step.title}</span>
                {p.total > 1 ? <span className="hidden text-xs tabular-nums text-wt-text-muted md:inline">{p.done}/{p.total}</span> : null}
              </button>
              {i < REVIEW_STEPS.length - 1 ? (
                <span aria-hidden className={cn("h-px flex-1 transition-colors", complete ? "bg-emerald-500/50" : "bg-wt-border")} />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
