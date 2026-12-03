"use client";

import { useState } from "react";
import { CalendarClock, Globe2, Play, Shield, Square, UserCheck } from "lucide-react";

import { WINDOW_SCOPE_HINTS, WINDOW_SCOPE_LABELS } from "@/constants/pulse";
import { fromInputValue, toInputValue, type WindowState } from "@/components/dashboard/pulse/portal/portalModel";
import { InputField } from "@/components/dashboard/ui/forms";
import { Button } from "@/components/ui/button";
import { notifyError } from "@/lib/notify";
import { cn } from "@/lib/utils";
import type { SubmissionCycleItem, SubmissionCycleScope } from "@/types/kpi";
import { actorName } from "@/utils/pulse/actorName";

const ICONS = { GLOBAL: Globe2, EMPLOYEE: UserCheck, MANAGER: Shield, PERSON: UserCheck } as const;

const STATE_STYLE: Record<WindowState, { label: string; className: string }> = {
  open: { label: "Open", className: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" },
  scheduled: { label: "Scheduled", className: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400" },
  closed: { label: "Closed", className: "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-400" },
  unset: { label: "Not set", className: "border-wt-border bg-wt-surface-2 text-wt-text-muted" },
};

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
  const Icon = ICONS[scope];
  const style = STATE_STYLE[state];
  const isOpen = state === "open";

  const schedule = () => {
    if (!fromInputValue(start)) return notifyError("Pick when it should open.");
    if (end && new Date(end).getTime() <= new Date(start).getTime()) return notifyError("Close time must be after the open time.");
    onSchedule(start, end);
  };

  return (
    <li className="grid grid-cols-1 gap-4 px-4 py-4 sm:px-5 2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_auto] 2xl:items-start">
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]">
          <Icon className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-wt-text">{WINDOW_SCOPE_LABELS[scope]}</h3>
            <span className={cn("rounded-full border px-2 py-0.5 text-[11px] font-semibold", style.className)}>{style.label}</span>
          </div>
          <p className="mt-0.5 text-xs text-wt-text-muted">{WINDOW_SCOPE_HINTS[scope]}</p>
          {state === "scheduled" ? <p className="mt-1.5 text-xs text-amber-700 dark:text-amber-400">Opens {row?.window_start_at}</p> : null}
          {row?.updated_by ? <p className="mt-1.5 text-[11px] text-wt-text-faint">Last changed by {actorName(row.updated_by_name, row.updated_by)}</p> : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <InputField label="Opens at" type="datetime-local" value={start} onChange={setStart} />
        <InputField label="Closes at" type="datetime-local" value={end} onChange={setEnd} description="Blank = stays open." />
      </div>

      <div className="flex gap-2 xl:flex-col xl:pt-6">
        <Button
          type="button"
          size="sm"
          disabled={busy}
          onClick={onToggle}
          className={cn("flex-1 xl:w-32 xl:flex-none", isOpen ? "!bg-rose-500/10 !text-rose-700 hover:!bg-rose-500 hover:!text-white dark:!text-rose-400" : "!bg-emerald-600 !text-white hover:!bg-emerald-500")}
        >
          {isOpen ? <Square className="size-3.5" /> : <Play className="size-3.5" />}
          {busy ? "Working…" : isOpen ? "Close now" : "Open now"}
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={schedule} className="flex-1 xl:w-32 xl:flex-none">
          <CalendarClock className="size-3.5" /> Schedule
        </Button>
      </div>
    </li>
  );
}
