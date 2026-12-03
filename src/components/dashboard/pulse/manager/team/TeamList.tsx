"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { Pager, usePaged } from "@/components/dashboard/pulse/shared/Pager";
import { UserAvatar } from "@/components/dashboard/ui/profile";
import { cn } from "@/lib/utils";
import { byLongestWaiting, teamStatus, type TeamStatus } from "@/utils/pulse/managerCompare";
import { parseBusinessDateTime, waitingTone } from "@/utils/pulse/reminders";
import type { MonthlySubmissionItem } from "@/types/kpi";

const WAIT_TEXT = { calm: "text-wt-text-faint", warning: "text-amber-600 dark:text-amber-400", danger: "text-rose-600 dark:text-rose-400" } as const;

type Filter = "all" | TeamStatus;
const FILTERS: readonly { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "not-started", label: "Not started" },
  { value: "in-progress", label: "In progress" },
  { value: "sent-back", label: "Sent back" },
];

/** Whole days a review has waited on the manager (since it was submitted, or since HR sent it back); null when unknown. */
export function waitedDays(row: MonthlySubmissionItem, now: number): number | null {
  const at = parseBusinessDateTime(row.review_status === "NEEDS_MANAGER_REVIEW" ? row.updated_at : row.submitted_at);
  return at == null ? null : Math.max(0, Math.floor((now - at) / 86_400_000));
}

/** The month's team submissions waiting on me: filter by where each one stands, longest waiting first, one tap to open. */
export function TeamList({
  rows,
  selectedId,
  onSelect,
}: {
  rows: MonthlySubmissionItem[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  // How long each review has waited on you (since it was submitted, or since HR sent it back): amber from 3 days, red from 7.
  const [now] = useState(() => Date.now());
  const waited = (row: MonthlySubmissionItem) => waitedDays(row, now);

  const counts = useMemo(() => {
    const out: Record<Filter, number> = { all: rows.length, "not-started": 0, "in-progress": 0, "sent-back": 0 };
    for (const row of rows) out[teamStatus(row)] += 1;
    return out;
  }, [rows]);
  // A filter that has emptied (its last review was just submitted) falls back to everyone rather than showing nothing.
  const activeFilter: Filter = filter === "all" || counts[filter] > 0 ? filter : "all";
  const q = query.trim().toLowerCase();
  const shown = byLongestWaiting(
    rows.filter(
      (r) =>
        (activeFilter === "all" || teamStatus(r) === activeFilter) &&
        (!q || `${r.employee.name} ${r.employee.emp_id ?? ""} ${r.employee.email}`.toLowerCase().includes(q))
    ),
    waited
  );
  const paged = usePaged(shown, 12, [q, activeFilter]);

  return (
    <aside className="flex min-h-0 flex-col gap-3 rounded-2xl border border-wt-border bg-wt-surface-1 p-3" aria-label="Your team">
      <div className="flex items-baseline justify-between gap-2 px-1">
        <p className="text-sm font-semibold text-wt-text">{rows.length} waiting on you</p>
        <p className="text-xs text-wt-text-muted">Longest waiting first</p>
      </div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
        {FILTERS.filter((f) => f.value === "all" || counts[f.value] > 0).map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={activeFilter === f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50",
              activeFilter === f.value
                ? "border-[var(--wt-brand)] bg-[var(--wt-brand)] text-[var(--wt-brand-text)]"
                : "border-wt-border bg-wt-surface-1 text-wt-text-muted hover:border-[var(--wt-brand)]/40"
            )}
          >
            {f.label} <span className="tabular-nums opacity-80">{counts[f.value]}</span>
          </button>
        ))}
      </div>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-wt-text-faint" aria-hidden />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your team"
          aria-label="Search your team"
          className="h-9 w-full rounded-lg border border-wt-border bg-wt-surface-2/50 pl-9 pr-3 text-sm text-wt-text placeholder:text-wt-text-faint focus:outline-none focus:ring-2 focus:ring-[var(--wt-brand)]/40"
        />
      </div>
      <ul className="max-h-[60vh] space-y-1.5 overflow-y-auto pr-0.5">
        {shown.length === 0 ? <li className="px-2 py-6 text-center text-sm text-wt-text-muted">No one matches.</li> : null}
        {paged.pageItems.map((row) => {
          const active = row.id === selectedId;
          const status = teamStatus(row);
          const days = waited(row);
          return (
            <li key={row.id}>
              <button
                type="button"
                onClick={() => onSelect(row.id)}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors",
                  active ? "border-[var(--wt-brand)] bg-[var(--wt-brand-soft)]" : "border-transparent hover:bg-wt-surface-2"
                )}
              >
                <UserAvatar profile={{ name: row.employee.name, emp_id: row.employee.emp_id, email: row.employee.email }} fallbackName={row.employee.name} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-wt-text">{row.employee.name}</span>
                  <span className="block truncate text-xs text-wt-text-muted">
                    {row.employee.emp_id ?? row.employee.email}
                    {days != null ? (
                      <span className={cn("font-medium", WAIT_TEXT[waitingTone(days)])}>
                        {" "}· {days === 0 ? "today" : `${days}d waiting`}
                      </span>
                    ) : null}
                  </span>
                  {/* On its own line, so the name and how long they have waited are never cut off by it. */}
                  {status === "sent-back" ? (
                    <span className="mt-1 inline-block rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-400">Sent back by HR</span>
                  ) : status === "in-progress" ? (
                    <span className="mt-1 inline-block rounded-full bg-[var(--wt-brand-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--wt-brand)]">In progress</span>
                  ) : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <Pager {...paged} className="border-t border-wt-border pt-2.5" />
    </aside>
  );
}
