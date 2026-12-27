"use client";

import type { ReactNode } from "react";
import { Check, CheckCircle2 } from "lucide-react";

import { ReasonCounter, shortReasonHint } from "@/components/dashboard/pulse/ReasonCounter";
import { LEVEL_TONE } from "@/components/dashboard/pulse/employee/ratingTone";
import { RatingSelect } from "@/components/dashboard/pulse/employee/RatingSelect";
import { PULSE_COPY } from "@/constants/pulseCopy";
import { pulseRatingLabel } from "@/constants/pulseRatings";
import { cn } from "@/lib/utils";
import { isExplained, reasonRequired, selfCommentRequired } from "@/utils/pulseChecklist";

/** The employee's half: their level, as a coloured label, and their reason. Read-only. */
function EmployeeSide({ rating, comment }: { rating: number | null; comment?: string | null }) {
  return (
    <div className="flex h-full flex-col gap-2 rounded-xl bg-wt-surface-2/70 p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-wt-text-faint">Employee</p>
      <p className="flex items-center gap-2 text-sm font-medium text-wt-text">
        <span aria-hidden className={cn("size-2 shrink-0 rounded-full", rating ? LEVEL_TONE[rating]?.bar : "bg-wt-border-md")} />
        {rating ? pulseRatingLabel(rating) : "Not rated"}
      </p>
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-wt-text-muted [overflow-wrap:anywhere]">
        {comment?.trim() ? comment : rating != null && !selfCommentRequired(rating) ? "No comment added." : "No reason given."}
      </p>
    </div>
  );
}

/**
 * One KPI (or one Webknot value theme) under review: the employee's level and reason on the left, the manager's own
 * level and reason on the right, side by side so the two are compared at a glance (stacked on small screens). The
 * manager's half is the shared draft every manager on the review edits.
 */
export function SideBySideRow({
  domId,
  title,
  meta,
  detail,
  selfRating,
  selfComment,
  managerRating,
  managerComment,
  onRate,
  onComment,
  disabled = false,
  commentRequiredAbove,
  employeeFirstName,
  children,
}: {
  domId: string;
  title: string;
  meta?: string | null;
  detail?: string | null;
  selfRating: number | null;
  /** Why the employee gave themselves that rating. */
  selfComment?: string | null;
  managerRating: number | null;
  managerComment: string;
  onRate: (rating: number) => void;
  onComment: (comment: string) => void;
  disabled?: boolean;
  /** A rating at or below this level needs no reason (manager KPIs: Meets Expectations). Always required when unset. */
  commentRequiredAbove?: number;
  /** When set, a "Same as <name>" button copies the employee's level in one click (the reason is still the manager's own). */
  employeeFirstName?: string;
  /** Extra content under the heading, e.g. the values a theme covers. */
  children?: ReactNode;
}) {
  const direction =
    managerRating != null && selfRating != null && managerRating !== selfRating
      ? managerRating > selfRating
        ? "Higher than the employee"
        : "Lower than the employee"
      : null;
  const complete = isExplained(managerRating, managerComment, commentRequiredAbove);
  // Once a level is chosen, say whether a reason is needed for it.
  const required = reasonRequired(managerRating, commentRequiredAbove);
  const hint = complete
    ? null
    : managerRating == null
      ? null
      : (shortReasonHint(managerComment) ?? PULSE_COPY.rowNeedsComment);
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
      {/* Side by side once the row is 36rem wide; measured on the row, since the team list beside it eats the window. */}
      <div className="@container">
        <div className="grid grid-cols-1 gap-3 @xl:grid-cols-2">
          <EmployeeSide rating={selfRating} comment={selfComment} />
          <div className="flex flex-col gap-2 rounded-xl bg-[var(--wt-brand-soft)] p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--wt-brand)]">Your rating</p>
              {direction ? <p className="text-xs text-amber-700 dark:text-amber-400">{direction}</p> : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="min-w-40 flex-1">
                <RatingSelect value={managerRating} onChange={onRate} disabled={disabled} label={title} />
              </div>
              {employeeFirstName && !disabled && selfRating != null && selfRating >= 1 && managerRating !== selfRating ? (
                <button
                  type="button"
                  onClick={() => onRate(selfRating)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--wt-brand)] bg-wt-surface-1 px-3 text-[13px] font-semibold text-[var(--wt-brand)] transition-colors hover:bg-[var(--wt-brand-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50"
                >
                  <Check className="size-3.5" strokeWidth={3} aria-hidden /> Same as {employeeFirstName}
                </button>
              ) : null}
            </div>
            <textarea
              value={managerComment}
              onChange={(event) => onComment(event.target.value)}
              disabled={disabled}
              rows={3}
              maxLength={1000}
              placeholder={
                commentRequiredAbove == null
                  ? PULSE_COPY.managerRowCommentPlaceholder
                  : required && managerRating != null
                    ? "Your reason — required above Meets Expectations"
                    : "Your reason (optional at Meets Expectations or below; required above)"
              }
              aria-label={`Your reason for ${title}`}
              aria-required={required}
              className="field-sizing-content min-h-40 w-full resize-y rounded-xl border border-wt-border bg-wt-surface-2/50 px-3.5 py-2.5 text-sm text-wt-text placeholder:text-wt-text-faint transition-colors focus:border-[var(--wt-brand)]/60 focus:bg-wt-surface-1 focus:outline-none focus:ring-2 focus:ring-[var(--wt-brand)]/25 disabled:opacity-60"
            />
            <div className="flex items-start justify-between gap-3 text-xs">
              <span className="text-amber-700 dark:text-amber-400" aria-live="polite">{hint}</span>
              <ReasonCounter comment={managerComment} optional={!required} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
