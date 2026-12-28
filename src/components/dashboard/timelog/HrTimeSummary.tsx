"use client";

import { HrEmployeeTimelogWeekModal } from "@/components/dashboard/timelog/HrEmployeeTimelogWeekModal";
import { HrMonthlyTimelogSummary } from "@/components/dashboard/timelog/HrMonthlyTimelogSummary";
import { useHrTimeSummary } from "@/hooks/timelog/useHrTimeSummary";

/** HR's month: approved hours per person and week, with a person's week one click away. */
export function HrTimeSummary() {
  const summary = useHrTimeSummary(true);
  const { detail, setDetail } = summary;
  return (
    <>
      <HrMonthlyTimelogSummary
        month={summary.month}
        onMonthChange={summary.setMonth}
        weekStarts={summary.weekStarts}
        rows={summary.rows}
        loading={summary.loading}
        error={summary.error}
        onRefresh={summary.reload}
        onRowClick={(row, weekStart) => setDetail({ email: row.email, label: row.label, weekStart })}
      />
      {detail ? (
        <HrEmployeeTimelogWeekModal
          open
          employeeEmail={detail.email}
          employeeLabel={detail.label}
          weekStart={detail.weekStart}
          weekStarts={summary.weekStarts}
          onWeekStartChange={(weekStart) => setDetail({ ...detail, weekStart })}
          onClose={() => setDetail(null)}
        />
      ) : null}
    </>
  );
}
