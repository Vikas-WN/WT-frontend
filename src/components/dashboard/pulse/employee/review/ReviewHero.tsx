"use client";

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

import type { SaveState } from "@/components/dashboard/pulse/employee/review/useReviewForm";
import { cn } from "@/lib/utils";
import { formatMonthLabel } from "@/utils/pulseMonth";

const SAVE_COPY: Record<SaveState, { label: string; tone: string }> = {
  saved: { label: "Saved", tone: "text-emerald-700 dark:text-emerald-400" },
  saving: { label: "Saving…", tone: "text-wt-text-muted" },
  error: { label: "Couldn't save, will retry on your next edit", tone: "text-rose-600 dark:text-rose-400" },
};

export function SaveIndicator({ state }: { state: SaveState }) {
  const copy = SAVE_COPY[state];
  const Icon = state === "saving" ? Loader2 : state === "error" ? AlertCircle : CheckCircle2;
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", copy.tone)} role="status" aria-live="polite">
      <Icon className={cn("size-3.5", state === "saving" && "animate-spin")} aria-hidden />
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
    <section className="rounded-2xl border border-wt-border bg-wt-surface-1 px-4 py-3 sm:px-5" aria-label="Review progress">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 className="text-base font-semibold tracking-[-0.01em] text-wt-text">
          Self review <span className="font-normal text-wt-text-muted">· {formatMonthLabel(month)}</span>
        </h2>
        <SaveIndicator state={saveState} />
      </div>
      <div className="mt-2.5 flex items-center gap-3">
        <div
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-wt-surface-3"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Review completion"
        >
          <div className={cn("h-full rounded-full transition-[width] duration-500", complete ? "bg-emerald-500" : "bg-[var(--wt-brand)]")} style={{ width: `${pct}%` }} />
        </div>
        <span className="w-9 shrink-0 text-right text-xs font-semibold tabular-nums text-wt-text">{pct}%</span>
      </div>
      {missing.length > 0 && !complete ? (
        <button
          type="button"
          onClick={onJumpToNext}
          disabled={!onJumpToNext}
          className="mt-1.5 block w-full truncate rounded text-left text-xs text-wt-text-muted hover:text-wt-text enabled:underline-offset-2 enabled:hover:underline disabled:cursor-default"
        >
          {missing.length} left · Next: {missing[0]}
        </button>
      ) : (
        <p className="mt-1.5 truncate text-xs text-wt-text-muted">
          {complete ? "Everything's in. Head to Submit when you're ready." : "Work through the steps. Your answers save as you go."}
        </p>
      )}
    </section>
  );
}
