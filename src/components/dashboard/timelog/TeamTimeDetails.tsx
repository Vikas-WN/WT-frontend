"use client";

import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { RequestStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { TEAM_DETAILS_COPY as COPY } from "@/constants/teamTimeCalendar";
import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import { useTimelogDecider } from "@/hooks/timelog/useTimelogDecider";
import { hrmsService } from "@/services/hrms.service";
import { apiDateToInputValue, inputValueToApiDate } from "@/utils/apiDate";
import { TASK_CATEGORY_LABELS } from "@/utils/timelog/categories";
import { formatTimeRange12 } from "@/utils/timelog/timeInput";
import { ApprovedVersion } from "./ApprovedVersion";
import { EntryDecisionButtons } from "./EntryDecisionButtons";
import { ReviewActions } from "./ReviewActions";

export type TimeSelection = {
  email: string;
  label: string;
  start: string;
  end: string;
  approved: number;
  context: string;
};

function EntryItem({ entry, showDate, canDecide }: { entry: DayTimelogEntry; showDate: boolean; canDecide: boolean }) {
  const waiting = entry.status === "SUBMITTED";
  const task = [TASK_CATEGORY_LABELS[entry.task_category] ?? entry.task_category.replaceAll("_", " "), entry.sub_category].filter(Boolean).join(" / ");
  return (
    <li className="space-y-1 py-3.5 [overflow-wrap:anywhere] first:pt-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-wt-text">{entry.project_name || entry.project_code} · <span className="tabular-nums">{entry.hours}h</span></h3>
          <p className="text-xs text-wt-text-muted tabular-nums">{[showDate ? entry.log_date : "", formatTimeRange12(entry.start_time, entry.end_time), task, entry.project_name ? entry.project_code : ""].filter(Boolean).join(" · ")}</p>
        </div>
        <RequestStatusBadge status={entry.status} />
      </div>
      <p className="whitespace-pre-wrap text-wt-text">{entry.description || COPY.noDescription}</p>
      <ApprovedVersion entry={entry} canDecide={canDecide} />
      {entry.manager_comment ? <p className="text-wt-text-muted"><span className="font-medium">{waiting ? COPY.earlierFeedback : COPY.feedback}:</span> {entry.manager_comment}</p> : null}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-wt-text-muted">
          {entry.reviewed_by && !waiting ? COPY.reviewedBy(entry.reviewed_by, entry.reviewed_at ?? "")
            : entry.primary_manager_emails?.length ? COPY.manager(entry.primary_manager_emails.join(", ")) : null}
        </p>
        {canDecide ? <EntryDecisionButtons timelogId={entry.id} summary={`${entry.log_date} · ${entry.project_code} · ${entry.hours}h`} /> : null}
      </div>
    </li>
  );
}

/** One person's day, week or month beside the calendar: the entries, and the decision on each or on all of them. */
export function TeamTimeDetails({ selection, onClose }: { selection: TimeSelection; onClose: () => void }) {
  const { email, label, start, end, context } = selection;
  const canDecide = useTimelogDecider();
  const single = start === end;
  const title = single ? new Date(start + "T12:00:00").toLocaleDateString("en-GB", { dateStyle: "full" }) : context;
  const query = useQuery({
    queryKey: ["team-time-details", email, start, end],
    gcTime: 0,
    retry: false,
    queryFn: async () => {
      const response = await hrmsService.getTimelogEmployeeEntries({
        employeeEmail: email, startDate: inputValueToApiDate(start), endDate: inputValueToApiDate(end),
      });
      if (!Array.isArray(response.data)) throw new Error("Unexpected time log response");
      const entries: DayTimelogEntry[] = response.data;
      const stamp = (entry: DayTimelogEntry) => apiDateToInputValue(entry.log_date) + (entry.start_time ?? "");
      return [...entries].sort((a, b) => stamp(a).localeCompare(stamp(b)));
    },
  });
  // Recomputed from the loaded entries so the figure moves as entries are approved in this panel.
  const approved = query.data
    ? Number(query.data.filter((e) => e.status === "APPROVED").reduce((sum, e) => sum + e.hours, 0).toFixed(2))
    : selection.approved;

  return (
    <SidePanel open onClose={onClose} width="lg" title={title} description={`${label} · ${email}`}>
      <div className="text-sm">
        <p className="text-wt-text-muted tabular-nums">
          <span className="font-semibold text-wt-text">{COPY.approved(approved)}</span>
          {single ? ` · ${context}` : ""}{query.data ? ` · ${COPY.entries(query.data.length)}` : ""}
        </p>
        {query.data ? <ReviewActions entries={query.data} weekly={!single} range={{ start, end }} /> : null}
        <div className="mt-4 border-t border-wt-border pt-4">
          {query.isLoading ? <div role="status" aria-label={COPY.loading}><FormFieldsSkeleton rows={3} /></div> : null}
          {query.isError ? <EmptyState title={COPY.failed} action={<Button variant="outline" onClick={() => void query.refetch()}>{COPY.retry}</Button>} /> : null}
          {query.data?.length === 0 ? <EmptyState variant="inline" title={single ? COPY.emptyDay : COPY.emptyRange} /> : null}
          {query.data?.length ? (
            <ul className="divide-y divide-wt-border">
              {query.data.map((entry) => <EntryItem key={entry.id} entry={entry} showDate={!single} canDecide={canDecide(entry)} />)}
            </ul>
          ) : null}
        </div>
      </div>
    </SidePanel>
  );
}
