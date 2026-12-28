"use client";

import type { ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";

import { ReasonCounter, shortReasonHint } from "@/components/dashboard/pulse/ReasonCounter";
import { RatingSelect } from "@/components/dashboard/pulse/employee/RatingSelect";
import { ANSWER_FIELD_CLASS } from "@/components/dashboard/pulse/shared/choiceStyle";
import { LevelName } from "@/components/dashboard/pulse/shared/LevelName";
import { Button } from "@/components/ui/button";
import { PULSE_COPY } from "@/constants/pulseCopy";
import { isExplained, reasonRequired, selfCommentRequired } from "@/utils/pulseChecklist";

/** The employee's half: their level and their reason. Read-only. */
function EmployeeSide({ rating, comment }: { rating: number | null; comment?: string | null }) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-wt-text-muted">Employee</p>
      <p className="flex min-h-[var(--wt-control)] items-center"><LevelName rating={rating} /></p>
      <p className="whitespace-pre-wrap text-sm text-wt-text-muted [overflow-wrap:anywhere]">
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
      className="scroll-mt-24 px-4 py-3.5"
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-wt-text">{title}</p>
          {detail ? <p className="mt-0.5 max-w-[84ch] text-xs text-wt-text-muted">{detail}</p> : null}
          {meta ? <p className="text-xs text-wt-text-muted">{meta}</p> : null}
        </div>
        {complete ? <CheckCircle2 className="size-4 shrink-0 text-wt-success" aria-label="Complete" /> : null}
      </div>
      {children}
      {/* Side by side once the row is 36rem wide; measured on the row, since the team list beside it eats the window. */}
      <div className="@container">
        <div className="grid grid-cols-1 gap-x-6 gap-y-3 @xl:grid-cols-2">
          <EmployeeSide rating={selfRating} comment={selfComment} />
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-wt-text-muted">Your rating</p>
              {direction ? <p className="text-xs text-wt-warning">{direction}</p> : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="min-w-40 flex-1">
                <RatingSelect value={managerRating} onChange={onRate} disabled={disabled} label={title} />
              </div>
              {employeeFirstName && !disabled && selfRating != null && selfRating >= 1 && managerRating !== selfRating ? (
                <Button type="button" variant="outline" onClick={() => onRate(selfRating)}>Same as {employeeFirstName}</Button>
              ) : null}
            </div>
            <textarea
              value={managerComment}
              onChange={(event) => onComment(event.target.value)}
              disabled={disabled}
              rows={2}
              maxLength={1000}
              placeholder={
                commentRequiredAbove == null
                  ? PULSE_COPY.managerRowCommentPlaceholder
                  : required && managerRating != null
                    ? "Your reason, required above Meets Expectations"
                    : "Your reason (optional at Meets Expectations or below; required above)"
              }
              aria-label={`Your reason for ${title}`}
              aria-required={required}
              className={ANSWER_FIELD_CLASS}
            />
            <div className="flex items-start justify-between gap-3 text-xs">
              <span className="text-wt-warning" aria-live="polite">{hint}</span>
              <ReasonCounter comment={managerComment} optional={!required} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
