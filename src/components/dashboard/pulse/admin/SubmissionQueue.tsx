"use client";

import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { useState } from "react";
import { Lock } from "lucide-react";

import { Pager, usePaged } from "@/components/dashboard/pulse/shared/Pager";
import { StatusPill } from "@/components/dashboard/pulse/shared/StatusPill";
import { statusMeta } from "@/components/dashboard/pulse/shared/submissionStatus";
import { ALL, STATUS_ORDER, type MonthStats, type StatusFilter } from "@/components/dashboard/pulse/submissions/submissionsModel";
import { LevelPill } from "@/components/dashboard/pulse/insights/InsightsParts";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { parseBusinessDateTime, waitingTone } from "@/utils/pulse/reminders";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MonthlySubmissionItem } from "@/types/kpi";
import { Checkbox } from "@/components/ui/checkbox";

const WAIT_TEXT = { calm: "text-wt-text-muted", warning: "text-wt-warning", danger: "text-wt-danger" } as const;

/**
 * The month's submissions as a work queue: filter by status, search, tick the ones awaiting approval for a bulk
 * approve, and click one to review it in the pane beside the list.
 */
export function SubmissionQueue({
  rows,
  stats,
  filter,
  onFilter,
  query,
  onQuery,
  selectedId,
  onSelect,
  readyIds,
  blocked,
  picked,
  onTogglePick,
  onPickAll,
  onApprovePicked,
  bulkBusy,
}: {
  rows: readonly MonthlySubmissionItem[];
  stats: MonthStats;
  filter: StatusFilter;
  onFilter: (next: StatusFilter) => void;
  query: string;
  onQuery: (next: string) => void;
  selectedId: number | null;
  onSelect: (row: MonthlySubmissionItem) => void;
  /** Rows awaiting HR approval (can be ticked for bulk approval). */
  readyIds: ReadonlySet<number>;
  /** Rows awaiting approval that this person may not approve, and why. */
  blocked?: ReadonlyMap<number, "own" | "reviewed-as-manager">;
  picked: ReadonlySet<number>;
  onTogglePick: (id: number) => void;
  onPickAll: () => void;
  onApprovePicked: () => void;
  bulkBusy: boolean;
}) {
  const statuses: { key: StatusFilter; label: string; count: number }[] = [
    { key: ALL, label: "All", count: stats.total },
    ...STATUS_ORDER.filter((s) => (stats.byStatus[s] ?? 0) > 0).map((s) => ({ key: s as StatusFilter, label: statusMeta(s).label, count: stats.byStatus[s] })),
  ];
  const pickedCount = [...picked].filter((id) => readyIds.has(id)).length;
  const paged = usePaged(rows, 12, [filter, query]);
  // Days a review has waited for HR since the manager submitted it.
  const [now] = useState(() => Date.now());
  const waitedDays = (row: MonthlySubmissionItem) => {
    if (row.review_status !== "MANAGER_SUBMITTED") return null;
    const at = parseBusinessDateTime(row.manager_submitted_at);
    return at == null ? null : Math.max(0, Math.floor((now - at) / 86_400_000));
  };

  const why = (id: number) => (blocked?.get(id) === "own" ? "Your own review: someone else approves it" : "You reviewed this as its manager: someone else approves it");

  return (
    <aside aria-label="Submissions" className="overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1 lg:sticky lg:top-5">
      <div className="space-y-2 border-b border-wt-border p-3">
        <SearchInput id="pulse-queue-search" value={query} onChange={onQuery} placeholder="Name, ID or reviewer" aria-label="Search submissions" />
        <ToolbarFilterSelect
          compact
          className="w-full"
          value={filter}
          onChange={(next) => onFilter(next as StatusFilter)}
          options={statuses.map((s) => ({ value: s.key, label: s.key === ALL ? "All statuses" : `${s.label} (${s.count})` }))}
          aria-label="Status"
        />
        {readyIds.size > 0 ? (
          <div className="flex items-center gap-2">
            <p className="min-w-0 flex-1 text-xs text-wt-text-muted">{pickedCount ? `${pickedCount} of ${readyIds.size} selected` : `${readyIds.size} awaiting your approval`}</p>
            <Button type="button" variant="ghost" size="sm" onClick={onPickAll}>{pickedCount === readyIds.size ? "Clear" : "Select all"}</Button>
            {pickedCount > 0 ? <Button type="button" variant="outline" size="sm" disabled={bulkBusy} onClick={onApprovePicked}>{bulkBusy ? "Approving…" : `Approve ${pickedCount}`}</Button> : null}
          </div>
        ) : null}
      </div>

      {rows.length === 0 ? <p className="px-3 py-6 text-center text-sm text-wt-text-muted">No submissions match.</p> : null}
      <ul className="max-h-[60vh] divide-y divide-wt-border overflow-y-auto">
        {paged.pageItems.map((row) => {
          const active = row.id === selectedId;
          const days = waitedDays(row);
          const reviewer = row.reviewer?.name ?? (row.managers.length ? `${row.managers[0].name}${row.managers.length > 1 ? ` +${row.managers.length - 1}` : ""}` : null);
          return (
            <li key={row.id} className={cn("relative flex items-start gap-2.5 px-3 py-2 transition-colors", active ? "bg-wt-brand-soft" : "hover:bg-wt-surface-2")}>
              {readyIds.size > 0 ? (
                <span className="relative z-10 flex h-5 w-4 shrink-0 items-center justify-center">
                  {blocked?.get(row.id) ? (
                    <span title={why(row.id)}><Lock className="size-3.5 text-wt-text-muted" role="img" aria-label={why(row.id)} /></span>
                  ) : readyIds.has(row.id) ? (
                    <Checkbox checked={picked.has(row.id)} onCheckedChange={() => onTogglePick(row.id)} aria-label={`Select ${row.employee.name}'s review for approval`} />
                  ) : null}
                </span>
              ) : null}
              <PersonFace name={row.employee.name} who={personKey({ email: row.employee.email })} className="relative z-10" />
              <div className="min-w-0 flex-1">
                <button type="button" onClick={() => onSelect(row)} aria-current={active ? "true" : undefined} className="block w-full cursor-pointer truncate text-left text-sm font-medium text-wt-text after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-wt-brand">
                  {row.employee.name}
                </button>
                <p className="truncate text-xs text-wt-text-muted">{[row.employee.emp_id ?? row.employee.email, reviewer].filter(Boolean).join(", ")}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <StatusPill status={row.review_status} />
                  {row.final_score != null ? <LevelPill score={Number(row.final_score)} short size="xs" /> : days != null ? <span className={cn("text-xs", WAIT_TEXT[waitingTone(days)])}>{days === 0 ? "since today" : `waiting ${days}d`}</span> : null}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      <Pager {...paged} className="border-t border-wt-border px-3 py-2" />
    </aside>
  );
}
