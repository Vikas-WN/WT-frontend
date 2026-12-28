"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { WK_BUSINESS_SYNC_COPY as COPY } from "@/constants/wkBusinessSync";
import { useRunWkBusinessSync, useWkBusinessSyncStatus } from "@/hooks/wk-business/useWkBusinessSync";
import { cn } from "@/lib/utils";
import type { WkBusinessSyncStatus } from "@/types/wkBusinessSync";
import { formatApiDateTimeDisplay } from "@/utils/apiDate";

function summaryOf(s: WkBusinessSyncStatus): string {
  const when = formatApiDateTimeDisplay(s.finished_at ?? s.started_at);
  if (!s.configured) return COPY.notConfigured;
  if (s.ok === null) return COPY.never;
  return s.ok ? COPY.synced(when, s.clients_fetched, s.projects_fetched) : COPY.failed(when);
}

function detailOf(s: WkBusinessSyncStatus): string {
  if (!s.configured) return s.missing_settings?.length ? COPY.missingSettings(s.missing_settings.join(", ")) : "";
  return (s.ok === false ? s.error : s.warning) ?? "";
}

/** One line on how fresh the list is, with "Sync now" for HR and Admin. The technical reason opens on request. */
export function WkBusinessSyncStatusBar({ canSync, onSynced }: { canSync: boolean; onSynced: () => void }) {
  const { data } = useWkBusinessSyncStatus();
  const run = useRunWkBusinessSync(onSynced);
  // UI state: whether the reason is shown.
  const [open, setOpen] = useState(false);
  if (!data) return null;

  const problem = !data.configured || data.ok === false || Boolean(data.warning);
  const detail = detailOf(data);
  const Icon = problem ? AlertTriangle : CheckCircle2;
  return (
    <div className="text-sm text-wt-text-muted">
      <div className="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1">
        <p role="status" className="flex min-w-0 items-center gap-2">
          <Icon className={cn("size-4 shrink-0", problem ? "text-wt-warning" : "text-wt-success")} aria-hidden />
          <span className="min-w-0">{summaryOf(data)}</span>
        </p>
        {detail ? <Button type="button" variant="ghost" size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? COPY.hideDetails : COPY.details}</Button> : null}
        {canSync && data.configured ? (
          <Button type="button" variant="outline" size="sm" onClick={() => run.mutate()} disabled={run.isPending}>
            <RefreshCw className={cn("size-4", run.isPending && "animate-spin")} aria-hidden />
            {run.isPending ? COPY.syncing : COPY.syncNow}
          </Button>
        ) : null}
      </div>
      {open && detail ? <p className="pl-6 text-xs [overflow-wrap:anywhere]">{detail}</p> : null}
    </div>
  );
}
