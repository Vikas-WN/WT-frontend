"use client";

import { useMemo, useState } from "react";

import { ExportButtons } from "@/components/dashboard/pulse/admin/ExportButtons";
import { RatingBreakdown } from "@/components/dashboard/pulse/admin/reports/RatingBreakdown";
import { ReportSubmissions } from "@/components/dashboard/pulse/admin/reports/ReportSubmissions";
import { SubmissionReviewSheet } from "@/components/dashboard/pulse/admin/SubmissionReviewSheet";
import { useLoad } from "@/components/dashboard/pulse/admin/useLoad";
import { SummarySection } from "@/components/dashboard/pulse/employee/summary/SummarySection";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { SectionHeading } from "@/components/dashboard/pulse/shared/SectionHeading";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { hrmsService } from "@/services/hrms.service";
import type { AllTimeKpiSummary, EmployeeSummary, MonthlySubmissionItem } from "@/types/kpi";
import { employeeReport, perItemBreakdown, type BreakdownItem } from "@/utils/pulse/employeeReport";

/** One person's Pulse record: all-time summary, item by item, and every month they submitted. */
export function EmployeeReport({ employee }: { employee: EmployeeSummary }) {
  const [reloadTick, setReloadTick] = useState(0);
  const summaryQuery = useLoad<AllTimeKpiSummary>(() => hrmsService.getUserKpiSummary(employee.id), [reloadTick]);
  const historyQuery = useLoad<MonthlySubmissionItem[]>(
    () => hrmsService.getUserMonthlySubmissions(employee.id, { submissionType: "EMPLOYEE_MONTHLY_SUBMISSION" }),
    [reloadTick]
  );
  const history = useMemo(
    () =>
      (historyQuery.data ?? [])
        .filter((row) => row.review_status !== "DRAFT")
        .sort((a, b) => b.month.localeCompare(a.month)),
    [historyQuery.data]
  );
  const breakdown = useMemo(
    () =>
      perItemBreakdown(history).sort((a, b) => {
        const gap = (i: BreakdownItem) => (i.self != null && i.manager != null ? Math.abs(i.manager - i.self) : -1);
        return gap(b) - gap(a);
      }),
    [history]
  );
  const [reviewing, setReviewing] = useState<MonthlySubmissionItem | null>(null);

  const reload = () => setReloadTick((t) => t + 1);

  return (
    <div className="space-y-6">
      <SectionHeading title={employee.name} description={employee.emp_id ?? employee.email} actions={<ExportButtons build={() => employeeReport(employee, history)} disabled={history.length === 0} />} />

      {summaryQuery.status === "loading" ? (
        <TableRowsSkeleton rows={4} columns={4} />
      ) : summaryQuery.status === "error" || !summaryQuery.data ? (
        <LoadFailed what="the summary" onRetry={reload} />
      ) : summaryQuery.data.total_submissions > 0 ? (
        <SummarySection summary={summaryQuery.data} />
      ) : null}

      {breakdown.length > 0 ? <RatingBreakdown breakdown={breakdown} /> : null}

      <section aria-label="Submissions" className="space-y-3">
        <SectionHeading title="Submissions" />
        {historyQuery.status === "loading" ? (
          <TableRowsSkeleton rows={3} columns={3} />
        ) : historyQuery.status === "error" ? (
          <LoadFailed what="the history" onRetry={reload} />
        ) : history.length === 0 ? (
          <EmptyState title="No submissions yet" description="Months show up here once they are submitted." />
        ) : (
          <ReportSubmissions rows={history} onOpen={setReviewing} />
        )}
      </section>

      {reviewing ? (
        <SubmissionReviewSheet
          submission={reviewing}
          onClose={() => setReviewing(null)}
          onDone={() => {
            setReviewing(null);
            setReloadTick((t) => t + 1);
          }}
        />
      ) : null}
    </div>
  );
}

