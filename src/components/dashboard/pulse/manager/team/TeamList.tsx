"use client";

import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { useMemo, useState } from "react";

import { Pager, usePaged } from "@/components/dashboard/pulse/shared/Pager";
import { choiceClass } from "@/components/dashboard/pulse/shared/choiceStyle";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { cn } from "@/lib/utils";
import { byLongestWaiting, teamStatus, type TeamStatus } from "@/utils/pulse/managerCompare";
import { parseBusinessDateTime, waitingTone } from "@/utils/pulse/reminders";
import type { MonthlySubmissionItem } from "@/types/kpi";

const WAIT_TEXT = { calm: "text-wt-text-muted", warning: "text-wt-warning", danger: "text-wt-danger" } as const;

const STATUS_NOTE: Record<TeamStatus, { label: string; className: string } | null> = {
  "not-started": null,
  "in-progress": { label: "In progress", className: "text-wt-brand" },
  "sent-back": { label: "Sent back by HR", className: "text-wt-warning" },
};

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
    <aside className="overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1 xl:sticky xl:top-5" aria-label="Your team">
      <div className="space-y-2 border-b border-wt-border p-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-wt-text">{rows.length} waiting on you</h2>
          <p className="text-xs text-wt-text-muted">Longest first</p>
        </div>
        <SearchInput id="pulse-team-search" value={query} onChange={setQuery} placeholder="Search your team" aria-label="Search your team" />
        <div className="-ml-1 flex flex-wrap" role="group" aria-label="Filter by status">
          {FILTERS.filter((f) => f.value === "all" || counts[f.value] > 0).map((f) => (
            <button key={f.value} type="button" aria-pressed={activeFilter === f.value} onClick={() => setFilter(f.value)} className={choiceClass(activeFilter === f.value)}>
              {f.label} <span className="font-normal tabular-nums">{counts[f.value]}</span>
            </button>
          ))}
        </div>
      </div>
      {shown.length === 0 ? <p className="px-3 py-6 text-center text-sm text-wt-text-muted">No one matches.</p> : null}
      <ul className="max-h-[60vh] divide-y divide-wt-border overflow-y-auto">
        {paged.pageItems.map((row) => {
          const active = row.id === selectedId;
          const note = STATUS_NOTE[teamStatus(row)];
          const days = waited(row);
          return (
            <li key={row.id}>
              <button
                type="button"
                onClick={() => onSelect(row.id)}
                aria-current={active ? "true" : undefined}
                className={cn("flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-wt-brand", active ? "bg-wt-brand-soft" : "hover:bg-wt-surface-2")}
              >
                <PersonFace name={row.employee.name} who={personKey({ email: row.employee.email })} card={false} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-wt-text">{row.employee.name}</span>
                  <span className="block truncate text-xs text-wt-text-muted">
                    {row.employee.emp_id ?? row.employee.email}
                    {days != null ? <span className={WAIT_TEXT[waitingTone(days)]}>, {days === 0 ? "today" : `${days}d waiting`}</span> : null}
                  </span>
                  {/* On its own line, so the name and how long they have waited are never cut off by it. */}
                  {note ? <span className={cn("block text-xs font-medium", note.className)}>{note.label}</span> : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <Pager {...paged} className="border-t border-wt-border px-3 py-2" />
    </aside>
  );
}
