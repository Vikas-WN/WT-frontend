"use client";

import { AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { WK_BUSINESS_SYNC_COPY as COPY } from "@/constants/wkBusinessSync";
import { useRunWkBusinessSync, useWkBusinessSyncStatus } from "@/hooks/wk-business/useWkBusinessSync";
import { cn } from "@/lib/utils";
import { formatApiDateTimeDisplay } from "@/utils/apiDate";

/** One line on where WebTrak's clients and projects came from: when they were last pulled from WK Business, or that
 *  the last pull failed and the list may be out of date — plus "Sync now" for HR/Admin. */
export function WkBusinessSyncStatusBar({ canSync, onSynced }: { canSync: boolean; onSynced: () => void }) {
  const status = useWkBusinessSyncStatus();
  const run = useRunWkBusinessSync(onSynced);
  const s = status.data;
  if (!s) return null;

  const when = formatApiDateTimeDisplay(s.finished_at ?? s.started_at);
  const failed = !s.configured || s.ok === false || Boolean(s.warning);
  const text = !s.configured
    ? COPY.notConfigured
    : s.ok === null
      ? COPY.never
      : s.ok
        ? COPY.synced(when, s.clients_fetched, s.projects_fetched)
        : COPY.failed(when);
  const Icon = failed ? AlertTriangle : CheckCircle2;

  return (
    <div
      role="status"
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl border px-4 py-2.5 text-sm",
        failed ? "border-amber-500/30 bg-amber-500/10" : "border-wt-border bg-wt-surface-1"
      )}
    >
      <p className="flex min-w-0 items-start gap-2 text-wt-text-muted">
        <Icon className={cn("mt-0.5 size-4 shrink-0", failed ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400")} aria-hidden />
        <span className="min-w-0 [overflow-wrap:anywhere]">
          {text}
          {!s.configured && s.missing_settings?.length ? (
            <span className="block text-xs">{COPY.missingSettings(s.missing_settings.join(", "))}</span>
          ) : null}
          {s.ok === false && s.error ? <span className="block text-xs">{s.error}</span> : null}
          {s.ok !== false && s.warning ? <span className="block text-xs">{s.warning}</span> : null}
        </span>
      </p>
      {canSync && s.configured ? (
        <Button type="button" variant="outline" size="sm" onClick={() => run.mutate()} disabled={run.isPending}>
          <RefreshCw className={cn("size-4", run.isPending && "animate-spin")} aria-hidden /> {run.isPending ? COPY.syncing : COPY.syncNow}
        </Button>
      ) : null}
    </div>
  );
}
