"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ApprovalRemarkModal } from "@/components/dashboard/timelog/ApprovalRemarkModal/ApprovalRemarkModal";
import { TIMELOG_REVIEW_COPY as COPY } from "@/constants/timelogReview";
import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import { useTimelogReview, type ReviewRange, type ReviewScope } from "@/hooks/timelog/useTimelogReview";
import { inputValueToApiDate } from "@/utils/apiDate";

const SELECT_CLASS = "h-[var(--wt-control-sm)] rounded-md border border-wt-border-md bg-wt-surface-1 px-2 text-sm text-wt-text outline-none focus-visible:ring-2 focus-visible:ring-wt-brand";

/**
 * Approve a day, or approve or reject a whole Monday–Sunday week, of one person's submitted time logs.
 * `weekly` is set when the entries span more than one day; `projectCode` limits a week decision to one project.
 */
export function ReviewActions({ entries, weekly, range, projectCode }: {
  entries: DayTimelogEntry[];
  weekly: boolean;
  /** Days the entries were loaded for; weeks reaching outside it are not offered. */
  range: ReviewRange;
  projectCode?: string;
}) {
  const review = useTimelogReview(entries, range, projectCode);
  // UI state: which reject-with-remark dialog (day or week) is open, if any.
  const [rejecting, setRejecting] = useState<ReviewScope | null>(null);
  const rejectSummary = rejecting === "day"
    ? `${inputValueToApiDate(review.selectedDay)} · ${review.day.hours}h (${review.day.count})`
    : `${COPY.weekOf} ${inputValueToApiDate(review.selectedWeek)} · ${review.week.hours}h (${review.week.count})`;
  const locked = review.busy || review.confirming !== null;

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
      {review.hasPending && (
        <>
          {weekly && review.confirming !== "week" && (
            <select aria-label={COPY.daySelect} className={SELECT_CLASS} disabled={locked}
              value={review.selectedDay} onChange={(event) => review.setDay(event.target.value)}>
              {review.days.map((date) => <option key={date} value={date}>{inputValueToApiDate(date)}</option>)}
            </select>
          )}
          {review.confirming !== "week" && (
            <Button size="sm" variant="outline" type="button" disabled={review.busy} onClick={() => review.approve("day")}>
              {review.confirming === "day" ? COPY.confirm + " · " : ""}{COPY.approveDay} · {review.day.hours}h ({review.day.count})
            </Button>
          )}
          {review.confirming === null && (
            <Button size="sm" variant="outline" type="button" disabled={review.busy} onClick={() => setRejecting("day")}>
              {COPY.rejectDay}
            </Button>
          )}
          {weekly && review.weeks.length > 0 && review.confirming !== "day" && (
            <>
              {review.weeks.length > 1 && (
                <select aria-label={COPY.weekSelect} className={SELECT_CLASS} disabled={locked}
                  value={review.selectedWeek} onChange={(event) => review.setWeek(event.target.value)}>
                  {review.weeks.map((monday) => (
                    <option key={monday} value={monday}>{COPY.weekOf} {inputValueToApiDate(monday)}</option>
                  ))}
                </select>
              )}
              <Button size="sm" variant="brand" type="button" disabled={review.busy} onClick={() => review.approve("week")}>
                {review.confirming === "week" ? COPY.confirm + " · " : ""}{COPY.approveWeek} · {review.week.hours}h ({review.week.count})
              </Button>
              {review.confirming === null && (
                <Button size="sm" variant="outline" type="button" disabled={review.busy} onClick={() => setRejecting("week")}>
                  {COPY.rejectWeek}
                </Button>
              )}
            </>
          )}
          {review.confirming && <Button variant="outline" size="sm" type="button" onClick={review.cancel}>{COPY.cancel}</Button>}
        </>
      )}
      <span role="status">{review.busy ? COPY.working : review.message}</span>
      <ApprovalRemarkModal
        open={rejecting !== null}
        title={COPY.rejectTitle[rejecting ?? "week"]}
        description={`${rejectSummary}. ${COPY.rejectDescription}`}
        actionLabel={rejecting === "day" ? COPY.rejectDay : COPY.rejectWeek}
        actionVariant="destructive"
        loading={review.busy}
        remarkPlaceholder={COPY.rejectPlaceholder}
        onConfirm={(remark) => {
          if (rejecting) review.reject(rejecting, remark);
          setRejecting(null);
        }}
        onCancel={() => setRejecting(null)}
      />
    </div>
  );
}
