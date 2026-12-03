"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Upload } from "lucide-react";

import { SubmissionDetail } from "@/components/dashboard/pulse/admin/SubmissionDetail";
import { SubmissionQueue } from "@/components/dashboard/pulse/admin/SubmissionQueue";
import { LevelPill } from "@/components/dashboard/pulse/insights/InsightsParts";
import { useLoad } from "@/components/dashboard/pulse/admin/useLoad";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { MonthSwitcher } from "@/components/dashboard/pulse/shared/MonthSwitcher";
import { ALL, computeMonthStats, matchesQuery, type MonthStats, type StatusFilter } from "@/components/dashboard/pulse/submissions/submissionsModel";
import { useSubmissionLink } from "@/components/dashboard/pulse/useSubmissionLink";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ApiError } from "@/api/error";
import { useAuth } from "@/context/AuthContext";
import { notifyError, notifySuccess } from "@/lib/notify";
import { cn } from "@/lib/utils";
import { hrmsService } from "@/services/hrms.service";
import { approvalBlock, awaitingApprovalByMonth } from "@/utils/pulseApprovalQueue";
import { PULSE_QUERY_KEYS } from "@/constants/pulse";
import { currentMonthKey, formatMonthLabel } from "@/utils/pulseMonth";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";
import type { AdminMonthlyOverview, MonthlySubmissionItem } from "@/types/kpi";

/** The month at a glance, in one strip: how far along, and what is waiting on whom. */
function MonthStrip({ month, stats }: { month: string; stats: MonthStats }) {
  const percent = stats.total ? Math.round((stats.approved / stats.total) * 100) : 0;
  const items = [
    { label: "Awaiting your approval", value: stats.awaitingApproval, tone: "text-sky-600 dark:text-sky-400" },
    { label: "With managers", value: stats.withManagers, tone: "text-wt-text" },
    { label: "Sent back", value: stats.sentBack, tone: "text-amber-600 dark:text-amber-400" },
    { label: "Typical final score", value: <LevelPill score={stats.averageScore} short exact />, tone: "text-wt-text" },
  ];
  return (
    <div className="grid grid-cols-1 gap-3 rounded-2xl border border-wt-border bg-wt-surface-1 p-4 sm:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--wt-brand)]">{formatMonthLabel(month)}</p>
        <p className="mt-0.5 text-sm font-semibold text-wt-text">
          {stats.approved} of {stats.total} finalised
        </p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-wt-surface-3">
          <div className="h-full rounded-full bg-emerald-500 transition-[width] duration-700" style={{ width: `${percent}%` }} />
        </div>
      </div>
      {items.map((item) => (
        <div key={item.label} className="min-w-0 sm:border-l sm:border-wt-border sm:pl-4">
          <div className={cn("flex min-h-7 items-center text-xl font-bold tabular-nums", item.tone)}>{item.value}</div>
          <p className="text-[11px] text-wt-text-muted">{item.label}</p>
        </div>
      ))}
    </div>
  );
}

/**
 * HR/Admin's Pulse work area: pick a month, work down its queue on the left, and review the selected submission in
 * the pane beside it — approve it, or send it back to the manager. Several reviews awaiting approval can be approved
 * at once. Reviews waiting in other months are called out above, since the tab opens on the current month.
 */
export function ApprovalWorkspace() {
  const { user } = useAuth();
  const [chosenMonth, setChosenMonth] = useState<string | null>(null);
  const [filter, setFilter] = useState<StatusFilter>(ALL);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [picked, setPicked] = useState<ReadonlySet<number>>(new Set());
  const [confirmBulk, setConfirmBulk] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MonthlySubmissionItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [importing, setImporting] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const queryClient = useQueryClient();
  const refresh = useCallback(() => {
    setReloadTick((t) => t + 1);
    // The header's figures and the insights are cached queries: an approval changes them too.
    void queryClient.invalidateQueries({ queryKey: PULSE_QUERY_KEYS.all });
  }, [queryClient]);

  // Arriving from a notification (`?submission=`): load every month, then open that submission in its own month.
  // The link is dropped as soon as HR picks another month or submission.
  const { linkedId, clear: clearLink } = useSubmissionLink();
  const lookupMonth = linkedId != null ? undefined : (chosenMonth ?? currentMonthKey());
  const submissions = useLoad<{ month: string | undefined; rows: MonthlySubmissionItem[] }>(
    () => hrmsService.listAllMonthlySubmissions({ month: lookupMonth }).then((rows) => ({ month: lookupMonth, rows })),
    [lookupMonth, reloadTick]
  );
  const allMonthsLoaded = submissions.status === "done" && submissions.data?.month === undefined;
  const linkedRow = linkedId != null && allMonthsLoaded ? (submissions.data?.rows.find((r) => r.id === linkedId) ?? null) : null;
  const month = chosenMonth ?? linkedRow?.month ?? currentMonthKey();
  // Only supplies the cycle label for the month, which an approval can't change: not refetched on every refresh.
  const overview = useLoad<AdminMonthlyOverview>(() => hrmsService.getAdminMonthlyOverview({ month }), [month]);
  const awaitingAll = useLoad<MonthlySubmissionItem[]>(() => hrmsService.listAllMonthlySubmissions({ reviewStatus: "MANAGER_SUBMITTED" }), [reloadTick]);
  const approvalQueue = useMemo(() => awaitingApprovalByMonth(awaitingAll.data ?? [], user?.email), [awaitingAll.data, user?.email]);
  const waitingMonths = useMemo(() => new Set(approvalQueue.map((m) => m.month)), [approvalQueue]);
  const otherMonthsWaiting = approvalQueue.filter((m) => m.month !== month);

  useEffect(() => {
    if (linkedId == null || !allMonthsLoaded || linkedRow) return;
    notifyError("That submission couldn't be found — it may have been deleted.");
    clearLink();
  }, [linkedId, allMonthsLoaded, linkedRow, clearLink]);

  const monthRows = useMemo(() => {
    const data = submissions.data;
    if (!data) return [];
    if (data.month === undefined) return data.rows.filter((r) => r.month === month);
    return data.month === month ? data.rows : [];
  }, [submissions.data, month]);
  const stats = useMemo(() => computeMonthStats(monthRows), [monthRows]);
  const activeFilter: StatusFilter = filter === ALL || (stats.byStatus[filter] ?? 0) > 0 ? filter : ALL;
  const rows = useMemo(
    () => monthRows.filter((r) => (activeFilter === ALL || r.review_status === activeFilter) && matchesQuery(r, query)),
    [monthRows, activeFilter, query]
  );
  // Awaiting approval AND yours to approve: not your own review, nor one you reviewed as its manager (the backend refuses both).
  const readyIds = useMemo(
    () => new Set(monthRows.filter((r) => r.review_status === "MANAGER_SUBMITTED" && !approvalBlock(r, user?.email)).map((r) => r.id)),
    [monthRows, user?.email]
  );
  const blocked = useMemo(() => {
    const out = new Map<number, "own" | "reviewed-as-manager">();
    for (const r of monthRows) {
      const why = r.review_status === "MANAGER_SUBMITTED" ? approvalBlock(r, user?.email) : null;
      if (why) out.set(r.id, why);
    }
    return out;
  }, [monthRows, user?.email]);
  // Open the chosen row; otherwise the first one awaiting approval; otherwise the first in the list.
  const wantedId = selectedId ?? linkedRow?.id ?? null;
  const selected = rows.find((r) => r.id === wantedId) ?? rows.find((r) => readyIds.has(r.id)) ?? rows[0] ?? null;
  const selectedReady = [...picked].filter((id) => readyIds.has(id));
  const loading = submissions.status === "loading" && (submissions.data == null || (submissions.data.month !== undefined && submissions.data.month !== month));

  const changeMonth = (next: string) => {
    setChosenMonth(next);
    setSelectedId(null);
    setPicked(new Set());
    if (linkedId != null) clearLink();
  };
  const select = (id: number) => {
    setChosenMonth(month);
    setSelectedId(id);
    if (linkedId != null) clearLink();
  };

  const afterDecision = () => {
    // Move on to the next review awaiting approval, if any, then reload.
    const next = rows.find((r) => readyIds.has(r.id) && r.id !== selected?.id);
    setSelectedId(next?.id ?? selected?.id ?? null);
    refresh();
  };

  const approvePicked = async () => {
    setBulkBusy(true);
    try {
      const result = await hrmsService.bulkApproveMonthlySubmissions(selectedReady);
      if (result.approved.length) notifySuccess(`Approved ${result.approved.length} ${result.approved.length === 1 ? "review" : "reviews"}.`);
      if (result.skipped.length) {
        notifyError(`${result.skipped.length} not approved: ${[...new Set(result.skipped.map((s) => s.reason))].join(" ")}`);
      }
      setPicked(new Set());
      setConfirmBulk(false);
      refresh();
    } catch {
      notifyError("Couldn't approve the selected reviews. Please try again.");
    } finally {
      setBulkBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await hrmsService.deleteMonthlySubmission(deleteTarget.id);
      notifySuccess("Submission deleted.");
      setDeleteTarget(null);
      setSelectedId(null);
      refresh();
    } catch (error) {
      notifyError(toUserFriendlyApiErrorMessage(error, error instanceof ApiError ? error.message : "Couldn't delete the submission."));
    } finally {
      setDeleting(false);
    }
  };

  const handleImport = async (file: File) => {
    setImporting(true);
    try {
      const res = await hrmsService.importMonthlySubmissionsRatingsCsv(file);
      notifySuccess(res.message ?? "Ratings history imported.");
      refresh();
    } catch (error) {
      notifyError(toUserFriendlyApiErrorMessage(error, error instanceof ApiError ? error.message : "Couldn't import the CSV."));
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <MonthSwitcher value={month} onChange={changeMonth} marks={waitingMonths} />
          {overview.data?.six_month_review_month ? (
            <span
              className="rounded-full border border-[var(--wt-brand)]/25 bg-[var(--wt-brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--wt-brand)]"
              title="April and October close each six-month cycle (Nov–Apr and May–Oct), when the six-month result is due."
            >
              Last month of the {overview.data.cycle_key.startsWith("MAY-OCT") ? "May–Oct" : "Nov–Apr"} cycle
            </span>
          ) : null}
        </div>
        <div>
          <input
            ref={importInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void handleImport(file);
            }}
          />
          <Button type="button" variant="outline" size="sm" onClick={() => importInputRef.current?.click()} disabled={importing}>
            <Upload className="size-4" /> {importing ? "Importing…" : "Import ratings CSV"}
          </Button>
        </div>
      </div>

      {otherMonthsWaiting.length > 0 ? (
        <div role="status" className="flex flex-wrap items-center gap-2 rounded-2xl border border-sky-500/30 bg-sky-500/10 px-4 py-2.5 text-sm text-wt-text">
          <span className="mr-1 font-medium">Also waiting for your approval:</span>
          {otherMonthsWaiting.map((m) => (
            <Button
              key={m.month}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                changeMonth(m.month);
                setFilter("MANAGER_SUBMITTED");
              }}
            >
              {formatMonthLabel(m.month)} · {m.count}
            </Button>
          ))}
        </div>
      ) : null}

      <MonthStrip month={month} stats={stats} />

      {loading ? (
        <SectionLoading label="" />
      ) : submissions.status === "error" ? (
        <LoadFailed what={`the reviews for ${formatMonthLabel(month)}`} onRetry={refresh} />
      ) : monthRows.length === 0 ? (
        <EmptyState
          title={`Nothing submitted for ${formatMonthLabel(month)}`}
          description="Submissions show up here once people send their self reviews for this month. Months with reviews waiting for you have a dot in the month picker."
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
          <SubmissionQueue
            rows={rows}
            stats={stats}
            filter={activeFilter}
            onFilter={setFilter}
            query={query}
            onQuery={setQuery}
            selectedId={selected?.id ?? null}
            onSelect={(row) => select(row.id)}
            readyIds={readyIds}
            blocked={blocked}
            picked={picked}
            onTogglePick={(id) =>
              setPicked((prev) => {
                const next = new Set(prev);
                if (next.has(id)) next.delete(id);
                else next.add(id);
                return next;
              })
            }
            onPickAll={() => setPicked(selectedReady.length === readyIds.size ? new Set() : new Set(readyIds))}
            onApprovePicked={() => setConfirmBulk(true)}
            bulkBusy={bulkBusy}
          />
          {selected ? (
            <SubmissionDetail key={`${selected.id}:${selected.updated_at}`} submission={selected} onDone={afterDecision} onDelete={setDeleteTarget} />
          ) : (
            <EmptyState title="Pick a submission" description="Choose one from the list to review it here." />
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmBulk}
        title={`Approve ${selectedReady.length} ${selectedReady.length === 1 ? "review" : "reviews"}?`}
        description="Each one gets its final score from the manager's ratings and is locked, exactly as approving it on its own would. You can still send an approved review back to its manager later."
        confirmLabel={`Approve ${selectedReady.length}`}
        loading={bulkBusy}
        onCancel={() => setConfirmBulk(false)}
        onConfirm={() => void approvePicked()}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this submission?"
        description={deleteTarget ? `${deleteTarget.employee.name}'s ${formatMonthLabel(deleteTarget.month)} submission will be removed. This can't be undone.` : ""}
        confirmLabel="Delete"
        tone="danger"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
