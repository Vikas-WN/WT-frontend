"use client";

import { useState } from "react";
import { Lock, Search } from "lucide-react";

import { Pager, usePaged } from "@/components/dashboard/pulse/shared/Pager";
import { StatusPill } from "@/components/dashboard/pulse/shared/StatusPill";
import { statusMeta } from "@/components/dashboard/pulse/shared/submissionStatus";
import { ALL, STATUS_ORDER, type MonthStats, type StatusFilter } from "@/components/dashboard/pulse/submissions/submissionsModel";
import { LevelPill } from "@/components/dashboard/pulse/insights/InsightsParts";
import { UserAvatar } from "@/components/dashboard/ui/profile";
import { parseBusinessDateTime, waitingTone } from "@/utils/pulse/reminders";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MonthlySubmissionItem } from "@/types/kpi";
import { Checkbox } from "@/components/ui/checkbox";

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
  const chips: { key: StatusFilter; label: string; count: number }[] = [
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

  return (
    <aside className="flex min-h-0 flex-col gap-3 rounded-2xl border border-wt-border bg-wt-surface-1 p-3 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-wt-text-faint" aria-hidden />
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search name, ID or reviewer"
          aria-label="Search submissions"
          className="h-9 w-full rounded-lg border border-wt-border bg-wt-surface-2/50 pl-9 pr-3 text-sm text-wt-text placeholder:text-wt-text-faint focus:outline-none focus:ring-2 focus:ring-[var(--wt-brand)]/40"
        />
      </div>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by status">
        {chips.map((chip) => {
          const active = chip.key === filter;
          return (
            <button
              key={chip.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onFilter(chip.key)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors",
                active ? "border-[var(--wt-brand)] bg-[var(--wt-brand)] text-[var(--wt-brand-text)]" : "border-wt-border text-wt-text-muted hover:text-wt-text"
              )}
            >
              {chip.label}
              <span className={cn("tabular-nums", active ? "opacity-80" : "text-wt-text-faint")}>{chip.count}</span>
            </button>
          );
        })}
      </div>

      {readyIds.size > 0 ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-3 py-2">
          <p className="min-w-0 flex-1 text-xs text-wt-text">
            <span className="font-semibold">{readyIds.size}</span> awaiting your approval{pickedCount ? ` · ${pickedCount} selected` : ""}
          </p>
          <Button type="button" variant="ghost" size="sm" onClick={onPickAll}>
            {pickedCount === readyIds.size ? "Clear" : "Select all"}
          </Button>
          <Button type="button" variant="brand" size="sm" disabled={pickedCount === 0 || bulkBusy} onClick={onApprovePicked}>
            {bulkBusy ? "Approving…" : `Approve ${pickedCount || ""}`.trim()}
          </Button>
        </div>
      ) : null}

      <ul className="-mr-1 min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
        {rows.length === 0 ? <li className="px-2 py-8 text-center text-sm text-wt-text-muted">No submissions match.</li> : null}
        {paged.pageItems.map((row) => {
          const active = row.id === selectedId;
          const ready = readyIds.has(row.id);
          return (
            <li key={row.id} className="relative">
              <div
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border px-2.5 py-2 transition-colors",
                  active ? "border-[var(--wt-brand)] bg-[var(--wt-brand-soft)]" : "border-transparent hover:bg-wt-surface-2"
                )}
              >
                {readyIds.size > 0 ? (
                  <span className="relative z-10 flex w-4 shrink-0 justify-center">
                    {blocked?.get(row.id) ? (
                      <Lock
                        className="size-3.5 text-wt-text-faint"
                        aria-label={blocked.get(row.id) === "own" ? "Your own review: someone else approves it" : "You reviewed this as its manager: someone else approves it"}
                      >
                        <title>{blocked.get(row.id) === "own" ? "Your own review: someone else approves it" : "You reviewed this as its manager: someone else approves it"}</title>
                      </Lock>
                    ) : ready ? (
                      <Checkbox
                        checked={picked.has(row.id)}
                        onCheckedChange={() => onTogglePick(row.id)}
                        aria-label={`Select ${row.employee.name}'s review for approval`}

                      />
                    ) : null}
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => onSelect(row)}
                  aria-current={active ? "true" : undefined}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left after:absolute after:inset-0 after:content-['']"
                >
                  <UserAvatar profile={{ name: row.employee.name, emp_id: row.employee.emp_id, email: row.employee.email }} fallbackName={row.employee.name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-wt-text">{row.employee.name}</span>
                    <span className="block truncate text-[11px] text-wt-text-muted">
                      {row.employee.emp_id ?? row.employee.email}
                      {row.reviewer ? ` · ${row.reviewer.name}` : row.managers.length ? ` · ${row.managers[0].name}${row.managers.length > 1 ? ` +${row.managers.length - 1}` : ""}` : ""}
                    </span>
                  </span>
                </button>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  <StatusPill status={row.review_status} className="px-2 py-0.5 text-[10px]" />
                  {row.final_score != null ? (
                    <LevelPill score={Number(row.final_score)} short size="xs" />
                  ) : waitedDays(row) != null ? (
                    <span
                      className={cn(
                        "text-[10px] font-semibold tabular-nums",
                        { calm: "text-wt-text-faint", warning: "text-amber-600 dark:text-amber-400", danger: "text-rose-600 dark:text-rose-400" }[waitingTone(waitedDays(row) ?? 0)]
                      )}
                    >
                      {waitedDays(row) === 0 ? "since today" : `waiting ${waitedDays(row)}d`}
                    </span>
                  ) : null}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      <Pager {...paged} className="border-t border-wt-border pt-2.5" />
    </aside>
  );
}
