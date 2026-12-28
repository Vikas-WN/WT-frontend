"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { hrmsService } from "@/services/hrms.service";
import { Button } from "@/components/ui/button";
import { TIMELOG_REVIEW_COPY } from "@/constants/timelogReview";
import { ApprovedVersion } from "./ApprovedVersion";
import { ApprovalRemarkModal } from "./ApprovalRemarkModal/ApprovalRemarkModal";
import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";

const COPY = TIMELOG_REVIEW_COPY.inbox;

/** Entries this person has to decide: escalated ones and, for HR and Admin, changes to approved entries. */
export function EscalatedTimeLogs() {
  const { user } = useAuth();
  const requested = useSearchParams().get("review") === "escalated";
  const client = useQueryClient();
  const [action, setAction] = useState<{ entry: DayTimelogEntry; reject: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inbox = useQuery({
    queryKey: ["timelog-escalations", user?.email, user?.roles],
    enabled: !!user?.email,
    gcTime: 0,
    refetchInterval: 60000,
    queryFn: async () => (await hrmsService.getEscalatedTimelogs()).data ?? [],
  });

  async function decide(remark: string) {
    if (!action || busy || (action.reject && !remark.trim())) return;
    setBusy(true);
    try {
      await hrmsService.updateTimelogStatus({
        timelog_id: action.entry.id,
        status: action.reject ? "REJECTED" : "APPROVED",
        manager_comment: remark.trim() || undefined,
      });
      setError("");
    } catch {
      setError(COPY.unconfirmed);
    } finally {
      setAction(null);
      await client.invalidateQueries({ predicate: ({ queryKey }) =>
        /^(team-time-|project-timelogs-|timelog)/.test(String(queryKey[0]))
      });
      setBusy(false);
    }
  }

  if (!requested && !inbox.data?.length && !action && !error) return null;
  return (
    <section className="wt-list-workspace text-sm" aria-label={COPY.title(inbox.data?.length ?? 0)}>
      <div className="wt-list-heading"><h2 className="text-base font-semibold text-wt-text">{COPY.title(inbox.data?.length ?? 0)}</h2></div>
      {inbox.isLoading && <p role="status" className="px-4 py-3 text-wt-text-muted">{COPY.loading}</p>}
      {inbox.isError && <div className="flex flex-wrap items-center gap-3 px-4 py-3"><p>{COPY.failed}</p><Button variant="outline" size="sm" type="button" onClick={() => void inbox.refetch()}>{COPY.retry}</Button></div>}
      {error && <p role="alert" className="px-4 py-3 text-wt-danger">{error}</p>}
      {inbox.data?.length === 0 && <p className="px-4 py-3 text-wt-text-muted">{COPY.empty}</p>}
      <ul className="wt-flush max-h-[50vh] divide-y divide-wt-border overflow-y-auto">
        {inbox.data?.map((entry) => (
          <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0 flex-1 basis-72 break-words">
              <p className="font-medium text-wt-text">{entry.employee_email} · {entry.log_date} · {entry.hours}h</p>
              <p>{entry.project_name || entry.project_code} · {entry.sub_category || entry.task_category}
                {entry.start_time && entry.end_time && " · " + entry.start_time + " – " + entry.end_time}</p>
              <p className="text-wt-text-muted">{entry.description}</p>
              <ApprovedVersion entry={entry} canDecide />
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" type="button" disabled={busy} onClick={() => setAction({ entry, reject: false })}>{TIMELOG_REVIEW_COPY.approveEntry}</Button>
              <Button size="sm" variant="outline" type="button" className="text-wt-danger" disabled={busy} onClick={() => setAction({ entry, reject: true })}>{TIMELOG_REVIEW_COPY.rejectEntry}</Button>
            </div>
          </li>
        ))}
      </ul>
      {action && <ApprovalRemarkModal open title={action.reject ? COPY.rejectTitle : COPY.approveTitle}
        description={[action.entry.employee_email, action.entry.log_date, action.entry.hours + "h"].join(" · ")}
        actionLabel={action.reject ? TIMELOG_REVIEW_COPY.rejectEntry : TIMELOG_REVIEW_COPY.approveEntry} actionVariant={action.reject ? "destructive" : "brand"}
        showRemarkField={action.reject} remarkPlaceholder={COPY.remark} loading={busy}
        onConfirm={decide} onCancel={() => setAction(null)} />}
    </section>
  );
}
