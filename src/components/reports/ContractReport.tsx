"use client";

import { BarTable } from "@/components/reports/parts/BarTable";
import { ReportPage } from "@/components/reports/parts/ReportPage";
import { ReportState } from "@/components/reports/parts/ReportState";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { CONTRACT_COPY as COPY, REPORT_COPY } from "@/constants/reports";
import { useContractReport } from "@/hooks/reports/useHrReports";
import type { ContractRow } from "@/types/reports";
import { formatUiStatusLabel } from "@/utils/statusLabel";

/** People per type of contract; the bar runs to the whole workforce, so its length is the share. */
export function ContractTable({ types, total }: { types: readonly ContractRow[]; total: number }) {
  return (
    <BarTable
      title={COPY.chart}
      rowHeader={COPY.type}
      series={[{ label: COPY.count, color: "one" }]}
      max={Math.max(1, total)}
      extraHeaders={[COPY.percent]}
      rows={types.map((row) => ({ key: row.employment_type, label: formatUiStatusLabel(row.employment_type), values: [row.count], extra: [`${row.workforce_percent}%`] }))}
      footer={{ key: "total", label: COPY.totalRow, values: [total], extra: ["100%"] }}
    />
  );
}

export function ContractReport() {
  const { hasHrAccess } = useDashboardAccess();
  const query = useContractReport(hasHrAccess);
  return (
    <ReportPage title={COPY.title} description={COPY.description} onRefresh={() => void query.refetch()} refreshing={query.isFetching} denied={!hasHrAccess && REPORT_COPY.hrAdminOnly}>
      <ReportState query={query}>{({ types, total }) => (types.length ? <ContractTable types={types} total={total} /> : <EmptyState title={COPY.empty} />)}</ReportState>
    </ReportPage>
  );
}
