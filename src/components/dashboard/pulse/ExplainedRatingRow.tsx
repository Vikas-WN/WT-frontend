"use client";

import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, CheckCircle2, Clock, Minus, Plus } from "lucide-react";

import { ReasonCounter, shortReasonHint } from "@/components/dashboard/pulse/ReasonCounter";
import { RatingSelect } from "@/components/dashboard/pulse/employee/RatingSelect";
import { PULSE_COPY } from "@/constants/pulseCopy";
import { pulseRatingLabel } from "@/constants/pulseRatings";
import { cn } from "@/lib/utils";
import { isSelfExplained, selfCommentRequired } from "@/utils/pulseChecklist";
import { lastMonthHint } from "@/utils/pulse/lastMonth";

/** Under the level picker: what this person said last month, and how this month compares. Names only, no scores. */
function LastMonthNote({ current, last }: { current: number | null; last: number | null | undefined }) {
  const hint = lastMonthHint(current, last);
  if (hint.kind === "first") return null;
  const label = pulseRatingLabel(hint.last);
  const Icon = hint.kind === "up" ? ArrowUp : hint.kind === "down" ? ArrowDown : hint.kind === "same" ? Minus : Clock;
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-wt-text-muted" aria-live="polite">
      <Icon
        className={cn("size-3.5 shrink-0", hint.kind === "up" && "text-emerald-600 dark:text-emerald-400", hint.kind === "down" && "text-amber-600 dark:text-amber-400")}
        aria-hidden
      />
      {hint.kind === "pending" ? (
        <span>
          Last month: <b className="font-semibold text-wt-text">{label}</b>
        </span>
      ) : hint.kind === "same" ? (
        <span>Same as last month</span>
      ) : (
        <span>
          {hint.kind === "up" ? "Up" : "Down"} from <b className="font-semibold text-wt-text">{label}</b> last month
        </span>
      )}
    </p>
  );
}

/** The DOM id a checklist item scrolls to. */
export function explainedRowDomId(kind: "kpi" | "value", id: number): string {
  return `pulse-${kind}-${id}`;
}

/**
 * One KPI or Webknot value in the self review: pick a level and, unless it is Meets Expectations, say why. The comment box
 * appears only for those levels, where the reason is required; the row says what is still missing rather than leaving
 * that to an error after Submit. The left edge turns green once nothing is.
 */
export function ExplainedRatingRow({
  domId,
  title,
  meta,
  detail,
  rating,
  comment,
  onRating,
  onComment,
  disabled = false,
  lastRating,
  children,
}: {
  domId: string;
  title: string;
  meta?: string | null;
  detail?: string | null;
  rating: number | null;
  comment: string;
  onRating: (rating: number) => void;
  onComment: (comment: string) => void;
  disabled?: boolean;
  /** The level given to this item last month (1-5), when there is one; shown under the picker. */
  lastRating?: number | null;
  /** Extra content under the heading, e.g. the values a theme covers. */
  children?: ReactNode;
}) {
  const rated = rating != null && rating >= 1;
  const required = selfCommentRequired(rating);
  // UI-only: whether the optional comment box (Meets Expectations) has been opened with the + button.
  const [optionalOpen, setOptionalOpen] = useState(false);
  const showComment = required || (rated && (optionalOpen || comment.trim().length > 0));
  const canAdd = rated && !required && !showComment && !disabled;
  const complete = isSelfExplained(rating, comment);
  const hint = complete ? null : !rated ? PULSE_COPY.rowNeedsRating : (shortReasonHint(comment) ?? PULSE_COPY.rowNeedsComment);

  return (
    <div
      id={domId}
      className="relative scroll-mt-24 overflow-hidden rounded-2xl bg-wt-surface-1 p-4 shadow-sm sm:p-5"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.9375rem] font-semibold leading-snug text-wt-text">{title}</p>
          {detail ? <p className="mt-1 text-xs leading-relaxed text-wt-text-muted">{detail}</p> : null}
          {meta ? <p className="mt-1 text-xs text-wt-text-faint">{meta}</p> : null}
        </div>
        {complete ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-500" aria-label="Complete" /> : null}
      </div>
      {children}
      <div className="flex items-start gap-2">
        <div className="w-full md:max-w-[18rem]">
          <RatingSelect value={rated ? rating : null} onChange={onRating} disabled={disabled} label={title} />
          <LastMonthNote current={rated ? rating : null} last={lastRating} />
        </div>
        {canAdd ? (
          <button
            type="button"
            onClick={() => setOptionalOpen(true)}
            title="Add a comment (optional)"
            aria-label={`Add a comment for ${title} (optional)`}
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-wt-border bg-wt-surface-2/60 text-wt-text-muted transition-colors hover:border-[var(--wt-brand)]/50 hover:text-[var(--wt-brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/40"
          >
            <Plus className="size-4" aria-hidden />
          </button>
        ) : null}
      </div>
      {showComment ? (
        <textarea
          value={comment}
          onChange={(event) => onComment(event.target.value)}
          disabled={disabled}
          rows={2}
          maxLength={1000}
          placeholder={required ? PULSE_COPY.rowCommentPlaceholder : PULSE_COPY.rowOptionalCommentPlaceholder}
          aria-label={`Why ${title}`}
          aria-required={required}
          className="field-sizing-content mt-3 min-h-32 w-full resize-y rounded-xl border border-wt-border bg-wt-surface-2/50 px-3.5 py-2.5 text-sm text-wt-text placeholder:text-wt-text-faint transition-colors focus:border-[var(--wt-brand)]/60 focus:bg-wt-surface-1 focus:outline-none focus:ring-2 focus:ring-[var(--wt-brand)]/25 disabled:opacity-60"
        />
      ) : null}
      <div className="mt-1.5 flex items-center justify-between gap-3 text-xs">
        <span className={hint ? "text-amber-700 dark:text-amber-400" : "text-transparent"} aria-live="polite">
          {hint ?? "·"}
        </span>
        {showComment ? <ReasonCounter comment={comment} optional={!required} /> : null}
      </div>
    </div>
  );
}
