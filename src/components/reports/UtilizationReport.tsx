"use client";

import Link from "next/link";

import { BenchTable } from "@/components/reports/BenchTable";
import { BarTable, type BarRow, type BarSeries } from "@/components/reports/parts/BarTable";
import { ReportPage } from "@/components/reports/parts/ReportPage";
import { ReportState } from "@/components/reports/parts/ReportState";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { REPORT_COPY, UTILIZATION_REPORT_COPY as COPY } from "@/constants/reports";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useBenchReport, useUtilizationReport } from "@/hooks/reports/useHrReports";
import type { DepartmentUtilizationRow } from "@/types/reports";

const FIGURES = [COPY.utilization, COPY.people, COPY.billed, COPY.buffer, COPY.investment, COPY.talentPool] as const;
const SERIES: readonly BarSeries[] = [
  { label: COPY.billed, color: "one" },
  { label: COPY.buffer, color: "two" },
  { label: COPY.investment, color: "three" },
  { label: COPY.talentPool, color: "four" },
];

const toBar = (row: DepartmentUtilizationRow): BarRow => ({
  key: row.department,
  label: row.department,
  values: [row.actual_billed, row.buffer, row.investment, row.talent_pool],
  extra: [row.head_count, `${row.utilization_percent}%`],
});

/** Billed, buffer, investment and talent pool time per department. */
export function UtilizationTable({ departments, total }: { departments: readonly DepartmentUtilizationRow[]; total: DepartmentUtilizationRow | null }) {
  const rows = [...departments].sort((a, b) => b.head_count - a.head_count);
  return <BarTable title={COPY.chart} hint={COPY.chartHint} rowHeader={COPY.department} series={SERIES} extraHeaders={[COPY.headcount, COPY.percent]} rows={rows.map(toBar)} footer={total ? toBar(total) : undefined} />;
}

export function UtilizationReport() {
  const { hasHrAccess, userRoles } = useDashboardAccess();
  const isHr = userRoles.includes("ROLE_HR");
  const query = useUtilizationReport(hasHrAccess);
  const bench = useBenchReport(hasHrAccess, isHr);
  const refresh = () => void Promise.all([query.refetch(), bench.refetch()]);

  return (
    <ReportPage title={COPY.title} description={COPY.description} onRefresh={refresh} refreshing={query.isFetching || bench.isFetching} denied={!hasHrAccess && REPORT_COPY.hrAdminOnly}>
      <ReportState query={query} figures={FIGURES}>
        {({ departments, total }) =>
          departments.length ? (
            <>
              {total ? (
                <SummaryStrip
                  label={COPY.summary}
                  items={[
                    { id: "utilization", label: COPY.utilization, value: `${total.utilization_percent}%` },
                    { id: "people", label: COPY.people, value: total.head_count },
                    { id: "billed", label: COPY.billed, value: total.actual_billed },
                    { id: "buffer", label: COPY.buffer, value: total.buffer },
                    { id: "investment", label: COPY.investment, value: total.investment },
                    { id: "talent", label: COPY.talentPool, value: total.talent_pool },
                  ]}
                />
              ) : null}
              <UtilizationTable departments={departments} total={total} />
            </>
          ) : (
            <EmptyState title={COPY.empty} description={COPY.emptyHint} />
          )
        }
      </ReportState>
      {bench.data?.length ? (
        <section className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold text-wt-text">{isHr ? COPY.benchTitle : COPY.investmentTitle}</h2>
            {isHr ? <Link href={DASHBOARD_ROUTES["reports-bench"]} className="text-sm font-medium text-wt-brand hover:underline">{COPY.benchLink}</Link> : null}
          </div>
          <BenchTable people={bench.data} label={COPY.rowsLabel} />
        </section>
      ) : null}
    </ReportPage>
  );
}
