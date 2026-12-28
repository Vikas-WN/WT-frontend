"use client";

import { useState } from "react";

import { useLoad } from "@/components/dashboard/pulse/admin/useLoad";
import { SummarySection } from "@/components/dashboard/pulse/employee/summary/SummarySection";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { ROWS_PANE_CLASS } from "@/components/dashboard/pulse/shared/choiceStyle";
import { SectionHeading } from "@/components/dashboard/pulse/shared/SectionHeading";
import { StagePipeline } from "@/components/dashboard/pulse/shared/StagePipeline";
import { StatusPill } from "@/components/dashboard/pulse/shared/StatusPill";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { hrmsService } from "@/services/hrms.service";
import type { AllTimeKpiSummary, MonthlySubmissionItem } from "@/types/kpi";
import { formatMonthLabel } from "@/utils/pulseMonth";

/** Every month's review and how far it got. */
function HistoryRows({ rows }: { rows: MonthlySubmissionItem[] }) {
  if (rows.length === 0) return <EmptyState title="No past reviews" description="Your monthly reviews show up here once you have sent one." />;
  return (
    <ul className={ROWS_PANE_CLASS}>
      {rows.map((row) => (
        <li key={row.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2.5">
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-wt-text">{formatMonthLabel(row.month)}</span>
            <span className="block text-xs text-wt-text-muted">
              {[row.cycle_label !== formatMonthLabel(row.month) ? row.cycle_label : null, row.locked ? "Locked" : null].filter(Boolean).join(", ")}
            </span>
          </span>
          <StagePipeline row={row} showLabels className="hidden sm:flex" />
          <span className="flex w-36 justify-end"><StatusPill status={row.review_status} /></span>
        </li>
      ))}
    </ul>
  );
}

/** Employee-facing all-time KPI summary and past reviews. Read-only. */
export function MyKpiSummaryPanel() {
  const [tick, setTick] = useState(0);
  const retry = () => setTick((t) => t + 1);
  const summary = useLoad<AllTimeKpiSummary>(() => hrmsService.getMyKpiSummary(), [tick]);
  const history = useLoad<MonthlySubmissionItem[]>(() => hrmsService.getMyMonthlySubmissionHistory(), [tick]);

  return (
    <div className="space-y-6">
      {summary.status === "loading" ? (
        <TableRowsSkeleton rows={3} columns={3} />
      ) : summary.status === "error" || !summary.data ? (
        <LoadFailed what="your summary" onRetry={retry} />
      ) : summary.data.total_submissions === 0 ? (
        <EmptyState title="No submissions yet" description="Your KPI summary will appear once you have a reviewed submission." />
      ) : (
        <SummarySection summary={summary.data} forEmployee />
      )}

      <section aria-label="Past reviews" className="space-y-3">
        <SectionHeading title="Past reviews" />
        {history.status === "loading" ? (
          <TableRowsSkeleton rows={3} columns={2} />
        ) : history.status === "error" ? (
          <LoadFailed what="your history" onRetry={retry} />
        ) : (
          <HistoryRows rows={history.data ?? []} />
        )}
      </section>
    </div>
  );
}
