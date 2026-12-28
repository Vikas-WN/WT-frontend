"use client";

import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { RequiredMark } from "@/components/ui/required-mark";
import { useState } from "react";
import { Search, Trash2, UserPlus } from "lucide-react";

import { Pager, usePaged } from "@/components/dashboard/pulse/shared/Pager";
import { PERSON_WINDOW_HOURS, personRows, fromInputValue, windowState } from "@/components/dashboard/pulse/portal/portalModel";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { InputField } from "@/components/dashboard/ui/forms";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useChangeCycle, useWindowCandidates } from "@/hooks/pulse/usePulse";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import { notifyError } from "@/lib/notify";
import { formatApiDateTime } from "@/utils/apiDate";
import { formatMonthLabel } from "@/utils/pulseMonth";
import type { EmployeeSummary, SubmissionCycleItem } from "@/types/kpi";

/** Individual windows: open Pulse for one named employee for this month —
 *  a late submission, a new joiner, anyone the shared windows missed. */
export function IndividualWindows({ rows, month, nowMs }: { rows: SubmissionCycleItem[]; month: string; nowMs: number }) {
  const mine = personRows(rows, month);
  const minePages = usePaged(mine, 10, [month]);
  const change = useChangeCycle();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<EmployeeSummary | null>(null);
  const [end, setEnd] = useState("");
  const [removing, setRemoving] = useState<SubmissionCycleItem | null>(null);
  const debounced = useSearchTerm(query);
  const candidates = useWindowCandidates(debounced);
  const showList = query.trim().length > 0 && !picked;

  const open = () => {
    if (!picked) return;
    const closes = fromInputValue(end);
    if (end && !closes) return notifyError("Pick a valid close time.");
    if (end && new Date(end).getTime() <= Date.now()) return notifyError("Close time must be in the future.");
    if (end && new Date(end).getTime() > Date.now() + PERSON_WINDOW_HOURS * 3_600_000) return notifyError(`An individual window can stay open for ${PERSON_WINDOW_HOURS} hours at most.`);
    const existing = mine.find((r) => r.user_id === picked.id);
    const changes = { window_start_at: formatApiDateTime(new Date()), window_end_at: closes, manual_closed: false };
    const done = () => {
      setPicked(null);
      setQuery("");
      setEnd("");
    };
    const success = `Opened ${formatMonthLabel(month)} for ${picked.name}. It closes ${end ? "at the time you set" : `in ${PERSON_WINDOW_HOURS} hours`}; HR has been told.`;
    if (existing) change.mutate({ kind: "update", id: existing.id, changes, success }, { onSuccess: done });
    else change.mutate({ kind: "create", payload: { cycle_key: month, scope: "PERSON", user_id: picked.id, ...changes }, success }, { onSuccess: done });
  };

  return (
    <section className="space-y-3 border-t border-wt-border pt-4">
      <header>
        <h3 className="text-base font-semibold text-wt-text">Windows for one person, {formatMonthLabel(month)}</h3>
        <p className="mt-0.5 max-w-[84ch] text-sm text-wt-text-muted">Open Pulse for one employee only, even when the shared windows are closed. It closes by itself after {PERSON_WINDOW_HOURS} hours at most, and HR/Admin are notified.</p>
      </header>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_14rem_auto] lg:items-start">
        <div className="relative">
          <label className="mb-1.5 block text-sm font-medium text-wt-text" htmlFor="person-search">Employee <RequiredMark /></label>
          <Search className="pointer-events-none absolute left-3 top-[2.35rem] size-4 text-wt-text-faint" aria-hidden />
          <input
            id="person-search"
            value={picked ? `${picked.name}${picked.emp_id ? ` (${picked.emp_id})` : ""}` : query}
            onChange={(e) => { setPicked(null); setQuery(e.target.value); }}
            placeholder="Search by name, email or employee ID"
            className="h-[var(--wt-control)] w-full rounded-lg border border-wt-border-md bg-wt-surface-1 pl-9 pr-3 text-sm text-wt-text placeholder:text-wt-text-muted focus-visible:outline-2 focus-visible:outline-wt-brand"
          />
          {showList ? (
            <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-wt-border bg-wt-surface-1 p-1 shadow-[var(--wt-shadow-lg)]">
              {candidates.isLoading ? <li className="px-3 py-2 text-sm text-wt-text-muted">Searching…</li> : null}
              {!candidates.isLoading && (candidates.data ?? []).length === 0 ? <li className="px-3 py-2 text-sm text-wt-text-muted">No employee found.</li> : null}
              {(candidates.data ?? []).map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => setPicked(c)} className="flex w-full flex-col rounded-lg px-3 py-2 text-left hover:bg-wt-surface-2">
                    <span className="text-sm font-medium text-wt-text">{c.name}</span>
                    <span className="text-xs text-wt-text-muted">{[c.emp_id, c.email].filter(Boolean).join(" · ")}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <InputField label="Closes at" type="datetime-local" value={end} onChange={setEnd} description={`Blank = after ${PERSON_WINDOW_HOURS} hours.`} />
        <Button type="button" className="lg:mt-[1.65rem]" variant="outline" disabled={!picked || change.isPending} onClick={open}>
          <UserPlus className="size-4" /> Open window
        </Button>
      </div>

      {mine.length === 0 ? (
        <p className="text-sm text-wt-text-muted">Nobody has a window of their own for {formatMonthLabel(month)}.</p>
      ) : (
        <ul className="divide-y divide-wt-border overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1">
          {minePages.pageItems.map((r) => {
            const state = windowState(r, nowMs);
            return (
              <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-2">
                <PersonFace name={r.user?.name ?? ""} who={personKey({ userId: r.user_id })} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-wt-text">{r.user?.name ?? `User #${r.user_id}`}</p>
                  <p className="truncate text-xs text-wt-text-muted">
                    {[r.user?.emp_id, r.window_end_at ? `closes ${r.window_end_at.slice(0, 16)}` : "no end"].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <WtStatusBadge tone={state === "open" ? "success" : state === "scheduled" ? "warning" : "neutral"}>{state === "open" ? "Open" : state === "scheduled" ? "Scheduled" : "Closed"}</WtStatusBadge>
                {state === "open" ? (
                  <Button type="button" variant="outline" size="sm" disabled={change.isPending} onClick={() => change.mutate({ kind: "update", id: r.id, changes: { manual_closed: true }, success: "Window closed." })}>
                    Close
                  </Button>
                ) : null}
                <Button type="button" variant="ghost" size="sm" aria-label={`Remove ${r.user?.name ?? "window"}`} onClick={() => setRemoving(r)}>
                  <Trash2 className="size-3.5" />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      <Pager {...minePages} />

      <ConfirmDialog
        open={removing != null}
        title="Remove this individual window?"
        description={removing ? `${removing.user?.name ?? "This employee"} will follow the shared windows again.` : undefined}
        confirmLabel="Remove"
        tone="danger"
        loading={change.isPending}
        onCancel={() => setRemoving(null)}
        onConfirm={() => removing && change.mutate({ kind: "delete", id: removing.id, success: "Window removed." }, { onSuccess: () => setRemoving(null) })}
      />
    </section>
  );
}
