"use client";

import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, CheckCircle2, Clock, Minus, Plus } from "lucide-react";

import { ReasonCounter, shortReasonHint } from "@/components/dashboard/pulse/ReasonCounter";
import { RatingSelect } from "@/components/dashboard/pulse/employee/RatingSelect";
import { ANSWER_FIELD_CLASS } from "@/components/dashboard/pulse/shared/choiceStyle";
import { Button } from "@/components/ui/button";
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
        className={cn("size-3.5 shrink-0", hint.kind === "up" && "text-wt-success", hint.kind === "down" && "text-wt-warning")}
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
 * that to an error after Submit. A tick shows once nothing is.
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
      <div className="flex items-start gap-2">
        <div className="w-full md:max-w-[18rem]">
          <RatingSelect value={rated ? rating : null} onChange={onRating} disabled={disabled} label={title} />
          <LastMonthNote current={rated ? rating : null} last={lastRating} />
        </div>
        {canAdd ? (
          <Button type="button" variant="ghost" onClick={() => setOptionalOpen(true)} aria-label={`Add a comment for ${title} (optional)`}><Plus aria-hidden />Add a comment</Button>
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
          className={cn(ANSWER_FIELD_CLASS, "mt-2")}
        />
      ) : null}
      {hint || showComment ? (
        <div className="mt-1 flex items-center justify-between gap-3 text-xs">
          <span className="text-wt-warning" aria-live="polite">{hint}</span>
          {showComment ? <ReasonCounter comment={comment} optional={!required} /> : null}
        </div>
      ) : null}
    </div>
  );
}
