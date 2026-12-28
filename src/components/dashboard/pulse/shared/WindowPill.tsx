"use client";

import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { WINDOW_SCOPE_LABELS } from "@/constants/pulse";
import type { SubmissionWindowStatus } from "@/types/kpi";

/** "Open, until 5 Oct, everyone" / "Closed" — whether Pulse accepts input
 *  for the month being looked at. */
export function WindowPill({
  status,
  loading = false,
  openLabel = "Open",
  closedLabel = "Closed",
}: {
  status: SubmissionWindowStatus | undefined;
  loading?: boolean;
  openLabel?: string;
  closedLabel?: string;
}) {
  if (loading || !status) {
    return <span className="h-6 w-28 animate-pulse rounded-md motion-reduce:animate-none bg-wt-surface-3" role="status" aria-label="Checking window" />;
  }
  const via = status.open && status.resolved_scope ? WINDOW_SCOPE_LABELS[status.resolved_scope].toLowerCase() : null;
  const details = [status.open && status.window_end_at ? `until ${status.window_end_at.slice(0, 16)}` : null, via].filter(Boolean).join(", ");
  return (
    <span className="inline-flex flex-wrap items-center gap-2 text-sm text-wt-text-muted">
      <WtStatusBadge tone={status.open ? "success" : "neutral"}>{status.open ? openLabel : closedLabel}</WtStatusBadge>
      {details}
    </span>
  );
}
