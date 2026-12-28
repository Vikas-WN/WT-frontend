"use client";

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

import type { SaveState } from "@/components/dashboard/pulse/employee/review/useReviewForm";
import { ProgressBar } from "@/components/dashboard/pulse/shared/ProgressBar";
import { cn } from "@/lib/utils";
import { formatMonthLabel } from "@/utils/pulseMonth";

const SAVE_COPY: Record<SaveState, { label: string; tone: string }> = {
  saved: { label: "Saved", tone: "text-wt-success" },
  saving: { label: "Saving…", tone: "text-wt-text-muted" },
  error: { label: "Couldn't save, will retry on your next edit", tone: "text-wt-danger" },
};

export function SaveIndicator({ state }: { state: SaveState }) {
  const copy = SAVE_COPY[state];
  const Icon = state === "saving" ? Loader2 : state === "error" ? AlertCircle : CheckCircle2;
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs", copy.tone)} role="status" aria-live="polite">
      <Icon className={cn("size-3.5", state === "saving" && "animate-spin motion-reduce:animate-none")} aria-hidden />
      {copy.label}
    </span>
  );
}

/** The top of the review, kept to two lines: which month and the autosave state, then one progress bar with what is next. */
export function ReviewHero({
  month,
  done,
  total,
  missing,
  saveState,
  onJumpToNext,
}: {
  month: string;
  done: number;
  total: number;
  missing: readonly string[];
  saveState: SaveState;
  /** Take the person to the first thing still missing. */
  onJumpToNext?: () => void;
}) {
  const pct = total === 0 ? 100 : Math.round((done / total) * 100);
  const complete = pct === 100 && missing.length === 0;
  return (
    <section aria-label="Review progress">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 className="text-base font-semibold text-wt-text">
          {formatMonthLabel(month)}
        </h2>
        <SaveIndicator state={saveState} />
      </div>
      <div className="mt-2 flex items-center gap-3">
        <ProgressBar done={done} total={total} label="Review completion" className="flex-1" />
        <span className="w-9 shrink-0 text-right text-xs font-semibold tabular-nums text-wt-text">{pct}%</span>
      </div>
      {missing.length > 0 && !complete ? (
        <button
          type="button"
          onClick={onJumpToNext}
          disabled={!onJumpToNext}
          className="mt-1 block min-h-6 w-full cursor-pointer truncate rounded text-left text-xs text-wt-text-muted hover:text-wt-text enabled:underline-offset-2 enabled:hover:underline disabled:cursor-default"
        >
          {missing.length} left. Next: {missing[0]}
        </button>
      ) : (
        <p className="mt-1.5 truncate text-xs text-wt-text-muted">
          {complete ? "Everything's in. Head to Submit when you're ready." : "Work through the steps. Your answers save as you go."}
        </p>
      )}
    </section>
  );
}
