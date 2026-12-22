"use client";

import { CalendarClock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WtLoaderCentered } from "@/components/dashboard/ui/WtLoader";
import { CONTENT_CARD_CLASS } from "@/components/dashboard/ui/uiLayout";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import { cn } from "@/lib/utils";
import { summarizeDay } from "@/utils/timelog/daySummary";
import { DayTimeline } from "../DayTimeline";
import { toTimelineEntries } from "../timelineEntries";
import { DayEntryList } from "./DayEntryList";
import { DayPanelHeader } from "./DayPanelHeader";
import type { DayEntriesPanelProps } from "./DayEntriesPanel.types";

const COPY = ADD_TIME_COPY.day;

function EmptyDay() {
  return (
    <div className="wt-fade-up flex flex-col items-center px-4 py-8 text-center">
      <CalendarClock className="size-8 text-wt-text-faint" strokeWidth={1.5} aria-hidden />
      <p className="mt-3 text-sm font-semibold text-wt-text">{COPY.emptyTitle}</p>
      <p className="mt-1 max-w-[17rem] text-sm text-wt-text-muted">{COPY.emptyDescription}</p>
    </div>
  );
}

/** The chosen day next to the calendar: how full it is, where the time went, and its entries. */
export function DayEntriesPanel(props: DayEntriesPanelProps) {
  const { selectedDate, entries, usualHours, loading, actionLoading, error, projectOptions, wave } = props;
  const summary = summarizeDay(entries, usualHours);
  const toFix = summary.rejectedCount > 0
    ? <span className="wt-fade-up text-sm font-medium text-rose-700 dark:text-rose-400">{COPY.toFix(summary.rejectedCount)}</span>
    : null;
  return (
    <section className={cn(CONTENT_CARD_CLASS, "flex flex-col")}>
      <div className="shrink-0 space-y-5 p-5">
        <DayPanelHeader selectedDate={selectedDate} usualHours={usualHours} summary={summary} addDisabled={actionLoading} waving={wave !== null} onAdd={props.onAdd} />
        <DayTimeline label={COPY.timeline} entries={toTimelineEntries(entries, projectOptions, wave)} />
      </div>
      <div key={selectedDate} role="group" data-day-entries aria-label={COPY.entriesLabel} tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-wt-border p-5 outline-none [scrollbar-width:thin] focus-visible:inset-ring-2 focus-visible:inset-ring-[var(--wt-brand)]">
        {error ? (
          <p role="alert" className="mb-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-800 dark:text-rose-300">{error}</p>
        ) : null}
        {loading ? (
          <div className="py-8"><WtLoaderCentered label={COPY.loading} /></div>
        ) : entries.length ? (
          <DayEntryList entries={entries} wave={wave} projectOptions={projectOptions} actionLoading={actionLoading} onEdit={props.onEdit} onDelete={props.onDelete} />
        ) : error ? null : <EmptyDay />}
      </div>
      {!loading && entries.length ? (
        <div className="flex min-h-15 shrink-0 items-center justify-between gap-3 border-t border-wt-border px-5 py-3">
          {toFix && summary.draftCount > 0 ? toFix : <span className="text-sm text-wt-text-muted">{COPY.entries(entries.length)}</span>}
          {summary.draftCount > 0 ? (
            <Button variant="brand" size="sm" type="button" disabled={actionLoading} onClick={props.onSubmit} title={COPY.submitHint}>
              {actionLoading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              {actionLoading ? COPY.submitting : COPY.submit(summary.draftCount)}
            </Button>
          ) : toFix ?? <span className="wt-fade-up text-sm font-medium text-wt-text">{COPY.submitted}</span>}
        </div>
      ) : null}
    </section>
  );
}
