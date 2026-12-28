"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import { summarizeDay } from "@/utils/timelog/daySummary";
import { DayTimeline } from "../DayTimeline";
import { toTimelineEntries } from "../timelineEntries";
import { DayEntryList } from "./DayEntryList";
import { DayPanelHeader } from "./DayPanelHeader";
import type { DayEntriesPanelProps } from "./DayEntriesPanel.types";

const COPY = ADD_TIME_COPY.day;

/** Entries on their way, in the shape they will have. */
function EntriesSkeleton() {
  return (
    <div role="status" aria-label={COPY.loading} className="divide-y divide-wt-border">
      {[0, 1].map((row) => (
        <div key={row} className="space-y-2 px-4 py-3">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="h-3.5 w-full" />
        </div>
      ))}
    </div>
  );
}

function EmptyDay() {
  return (
    <div className="px-4 py-8 text-center">
      <p className="text-sm font-semibold text-wt-text">{COPY.emptyTitle}</p>
      <p className="mx-auto mt-1 max-w-[17rem] text-sm text-wt-text-muted">{COPY.emptyDescription}</p>
    </div>
  );
}

/** The chosen day next to the calendar: how full it is, where the time went, and its entries. */
export function DayEntriesPanel(props: DayEntriesPanelProps) {
  const { selectedDate, entries, usualHours, loading, actionLoading, error, projectOptions, wave } = props;
  const summary = summarizeDay(entries, usualHours);
  const toFix = summary.rejectedCount > 0
    ? <span className="text-sm font-medium text-wt-danger">{COPY.toFix(summary.rejectedCount)}</span>
    : null;
  return (
    <section className="wt-list-workspace flex flex-col">
      <div className="shrink-0 space-y-3.5 p-4">
        <DayPanelHeader selectedDate={selectedDate} usualHours={usualHours} summary={summary} addDisabled={actionLoading} onAdd={props.onAdd} />
        <DayTimeline label={COPY.timeline} entries={toTimelineEntries(entries, projectOptions, wave)} />
      </div>
      <div key={selectedDate} role="group" data-day-entries aria-label={COPY.entriesLabel} tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-wt-border outline-none [scrollbar-width:thin] focus-visible:inset-ring-2 focus-visible:inset-ring-[var(--wt-brand)]">
        {error ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-2 border-b border-wt-danger-line bg-wt-danger-soft px-4 py-2 text-sm text-wt-danger">
            {error}
            <Button type="button" variant="outline" size="sm" disabled={loading} onClick={props.onRetry}>{ADD_TIME_COPY.page.retry}</Button>
          </div>
        ) : null}
        {loading ? (
          <EntriesSkeleton />
        ) : entries.length ? (
          <DayEntryList entries={entries} wave={wave} projectOptions={projectOptions} actionLoading={actionLoading} onEdit={props.onEdit} onDelete={props.onDelete} />
        ) : error ? null : <EmptyDay />}
      </div>
      {!loading && entries.length ? (
        <div className="flex min-h-13 shrink-0 items-center justify-between gap-3 border-t border-wt-border px-4 py-2">
          {toFix && summary.draftCount > 0 ? toFix : <span className="text-sm text-wt-text-muted">{COPY.entries(entries.length)}</span>}
          {summary.draftCount > 0 ? (
            <Button variant="brand" type="button" disabled={actionLoading} onClick={props.onSubmit} title={COPY.submitHint}>
              {actionLoading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              {actionLoading ? COPY.submitting : COPY.submit(summary.draftCount)}
            </Button>
          ) : toFix ?? <span className="text-sm font-medium text-wt-text">{COPY.submitted}</span>}
        </div>
      ) : null}
    </section>
  );
}
