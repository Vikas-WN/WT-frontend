"use client";

import { useState } from "react";

import { WINDOW_SCOPE_HINTS, WINDOW_SCOPE_LABELS } from "@/constants/pulse";
import { fromInputValue, toInputValue, type WindowState } from "@/components/dashboard/pulse/portal/portalModel";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { InputField } from "@/components/dashboard/ui/forms";
import { Button } from "@/components/ui/button";
import { notifyError } from "@/lib/notify";
import type { SubmissionCycleItem, SubmissionCycleScope } from "@/types/kpi";
import { actorName } from "@/utils/pulse/actorName";

const STATE_STYLE = {
  open: { label: "Open", tone: "success" },
  scheduled: { label: "Scheduled", tone: "warning" },
  closed: { label: "Closed", tone: "neutral" },
  unset: { label: "Not set", tone: "neutral" },
} as const satisfies Record<WindowState, { label: string; tone: string }>;

/** One shared window (Everyone / Employees / Managers) for the month on screen, as a row: who, status, times, actions. */
export function SharedWindowCard({
  scope,
  row,
  state,
  busy,
  onToggle,
  onSchedule,
}: {
  scope: Exclude<SubmissionCycleScope, "PERSON">;
  row: SubmissionCycleItem | null;
  state: WindowState;
  busy: boolean;
  onToggle: () => void;
  onSchedule: (start: string, end: string) => void;
}) {
  // Seeded once from the saved row; the parent remounts this card (via key)
  // when the row changes, so no effect is needed to keep it in sync.
  const [start, setStart] = useState(() => toInputValue(row?.window_start_at));
  const [end, setEnd] = useState(() => toInputValue(row?.window_end_at));
  const style = STATE_STYLE[state];
  const isOpen = state === "open";

  const schedule = () => {
    if (!fromInputValue(start)) return notifyError("Pick when it should open.");
    if (end && new Date(end).getTime() <= new Date(start).getTime()) return notifyError("Close time must be after the open time.");
    onSchedule(start, end);
  };

  return (
    <li className="grid gap-x-6 gap-y-3 px-4 py-3 xl:grid-cols-[minmax(0,1fr)_27rem_auto] xl:items-start">
      <div className="min-w-0">
        <h3 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-wt-text">{WINDOW_SCOPE_LABELS[scope]}<WtStatusBadge tone={style.tone}>{style.label}</WtStatusBadge></h3>
        <p className="mt-0.5 text-sm text-wt-text-muted">{WINDOW_SCOPE_HINTS[scope]}</p>
        {state === "scheduled" ? <p className="text-sm text-wt-warning">Opens {row?.window_start_at}</p> : null}
        {row?.updated_by ? <p className="text-xs text-wt-text-muted">Last changed by {actorName(row.updated_by_name, row.updated_by)}</p> : null}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <InputField label="Opens at" type="datetime-local" value={start} onChange={setStart} />
        <InputField label="Closes at" type="datetime-local" value={end} onChange={setEnd} description="Blank: stays open." />
      </div>
      <div className="flex gap-2 xl:pt-6">
        <Button type="button" variant="outline" disabled={busy} onClick={schedule}>Schedule</Button>
        <Button type="button" variant={isOpen ? "destructive" : "outline"} disabled={busy} onClick={onToggle} className="min-w-24">{busy ? "Working…" : isOpen ? "Close now" : "Open now"}</Button>
      </div>
    </li>
  );
}
