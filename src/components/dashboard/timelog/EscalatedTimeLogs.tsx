"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { hrmsService } from "@/services/hrms.service";
import { Button } from "@/components/ui/button";
import { ApprovalRemarkModal } from "./ApprovalRemarkModal/ApprovalRemarkModal";
import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";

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
      setError("Could not confirm the decision. Check the refreshed queue before retrying.");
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
    <section className="mb-5 space-y-3 rounded-xl border border-wt-border bg-wt-surface-1 p-4 text-sm">
      <h2 className="text-lg font-semibold">Escalated time logs ({inbox.data?.length ?? 0})</h2>
      {inbox.isLoading && <p>Loading reviews…</p>}
      {inbox.isError && <button onClick={() => void inbox.refetch()}>Couldn’t load reviews. Retry</button>}
      {error && <p role="alert">{error}</p>}
      {inbox.data?.length === 0 && <p>No escalated entries are waiting for you.</p>}
      <div className="max-h-[50vh] divide-y divide-wt-border overflow-y-auto">
        {inbox.data?.map((entry) => (
          <article key={entry.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0 flex-1 basis-72 break-words">
              <p className="font-medium">{entry.employee_email} · {entry.log_date} · {entry.hours}h</p>
              <p>{entry.project_name || entry.project_code} · {entry.sub_category || entry.task_category}
                {entry.start_time && entry.end_time && " · " + entry.start_time + " – " + entry.end_time}</p>
              <p className="text-wt-text-muted">{entry.description}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" disabled={busy} onClick={() => setAction({ entry, reject: false })}>Approve</Button>
              <Button size="sm" variant="destructive" disabled={busy} onClick={() => setAction({ entry, reject: true })}>Reject</Button>
            </div>
          </article>
        ))}
      </div>
      {action && <ApprovalRemarkModal open title={action.reject ? "Reject time log" : "Approve time log"}
        description={[action.entry.employee_email, action.entry.log_date, action.entry.hours + "h"].join(" · ")}
        actionLabel={action.reject ? "Reject" : "Approve"} actionVariant={action.reject ? "destructive" : "brand"}
        showRemarkField={action.reject} remarkPlaceholder="Rejection reason (required)" loading={busy}
        onConfirm={decide} onCancel={() => setAction(null)} />}
    </section>
  );
}
