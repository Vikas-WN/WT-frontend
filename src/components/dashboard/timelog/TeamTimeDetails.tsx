"use client";

import { ReviewActions } from "./ReviewActions";
import { EntryDecisionButtons } from "./EntryDecisionButtons";
import { Dialog } from "@base-ui/react/dialog";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { ApprovedVersion } from "./ApprovedVersion";
import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import { useTimelogDecider } from "@/hooks/timelog/useTimelogDecider";
import { hrmsService } from "@/services/hrms.service";
import { apiDateToInputValue, inputValueToApiDate } from "@/utils/apiDate";

export type TimeSelection = {
  email: string;
  label: string;
  start: string;
  end: string;
  approved: number;
  context: string;
};

export function TeamTimeDetails({ selection, onClose }: { selection: TimeSelection; onClose: () => void }) {
  const { email, label, start, end, context } = selection;
  const canDecide = useTimelogDecider();
  const single = start === end;
  const title = single
    ? new Date(start + "T12:00:00").toLocaleDateString("en-GB", { dateStyle: "full" })
    : context;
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
  // Recomputed from the loaded entries so the badge moves as entries are approved in this dialog.
  const approved = query.data
    ? Number(query.data.filter((e) => e.status === "APPROVED").reduce((sum, e) => sum + e.hours, 0).toFixed(2))
    : selection.approved;
  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="wt-modal-overlay fixed inset-0 z-[200] bg-slate-950/45 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-[201] flex max-h-[90dvh] w-[min(640px,94vw)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-wt-border bg-wt-surface-1 text-sm text-wt-text shadow-xl">
          <header className="border-b border-wt-border p-5">
            <Dialog.Close aria-label="Close time details" className="float-right rounded-lg p-2 hover:bg-wt-surface-2"><X size={18} /></Dialog.Close>
            <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
            <Dialog.Description className="mt-1 break-words">{label} · {email}</Dialog.Description>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
              <span className="rounded-md bg-emerald-500/10 px-2 py-1 text-emerald-700 dark:text-emerald-300">{approved}h approved</span>
              {single && <span className="rounded-md bg-wt-surface-2 px-2 py-1">{context}</span>}
              {query.data && <span className="px-2 py-1">{query.data.length} {query.data.length === 1 ? "entry" : "entries"}</span>}
            </div>
            {query.data && <ReviewActions entries={query.data} weekly={!single} range={{ start, end }} />}
          </header>
          <div className="space-y-3 overflow-y-auto overscroll-contain p-5">
            {query.isLoading && <p role="status">Loading time logs…</p>}
            {query.isError && <p role="alert">Couldn’t load time logs. <button className="underline" onClick={() => void query.refetch()}>Retry</button></p>}
            {query.data?.length === 0 && <p>No time entries are visible for this {single ? "day" : "week"}.</p>}
            {query.data?.map((entry) => (
              <article key={entry.id} className="space-y-2 break-words rounded-xl border border-wt-border p-4">
                <div className="flex flex-wrap items-center gap-2 font-semibold tabular-nums">
                  {!single && <span>{entry.log_date}</span>}
                  {entry.start_time && entry.end_time && <span>{entry.start_time} – {entry.end_time}</span>}
                  <span>{entry.hours}h</span>
                  <span className="ml-auto rounded-md bg-wt-surface-2 px-2 py-1 text-xs capitalize">{entry.status.toLowerCase()}</span>
                </div>
                <h3 className="font-medium">{entry.project_name} · {entry.project_code}</h3>
                <p className="text-xs text-wt-text-muted">{[entry.task_category.replaceAll("_", " "), entry.sub_category].filter(Boolean).join(" · ")}</p>
                <p className="whitespace-pre-wrap">{entry.description || "No description provided."}</p>
                <ApprovedVersion entry={entry} canDecide={canDecide(entry)} />
                {entry.manager_comment && <p className="rounded-lg bg-wt-surface-2 p-2">{entry.status === "SUBMITTED" ? "Earlier feedback, before this was corrected" : "Manager feedback"} · {entry.manager_comment}</p>}
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div className="text-xs leading-5 text-wt-text-muted">
                    {entry.reviewed_by && entry.status !== "SUBMITTED" ? <p>Reviewed by {entry.reviewed_by} · {entry.reviewed_at}</p>
                      : entry.primary_manager_emails?.length ? <p>Manager · {entry.primary_manager_emails.join(", ")}</p> : null}
                  </div>
                  {canDecide(entry) && (
                    <EntryDecisionButtons timelogId={entry.id} summary={`${entry.log_date} · ${entry.project_code} · ${entry.hours}h`} />
                  )}
                </div>
              </article>
            ))}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
