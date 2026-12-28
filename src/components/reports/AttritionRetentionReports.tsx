"use client";

import { useState } from "react";

import { AttritionBreakdown } from "@/components/reports/AttritionBreakdown";
import { ReportPage } from "@/components/reports/parts/ReportPage";
import { ReportState } from "@/components/reports/parts/ReportState";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { ATTRITION_COPY as COPY, FIRST_FINANCIAL_YEAR, REPORT_COPY } from "@/constants/reports";
import { useAttritionReport } from "@/hooks/reports/useHrReports";
import { financialYearOf } from "@/utils/reports/groupReport";

const FIGURES = [COPY.attrition, COPY.retention, COPY.exits, COPY.voluntary, COPY.involuntary, COPY.regretted, COPY.tenure] as const;

/** Who left in a financial year, and where it hurt. */
export function AttritionRetentionReports() {
  const { hasHrAccess } = useDashboardAccess();
  // Read once: the list of years only has to be right when the page opens.
  const [today] = useState(() => new Date());
  // UI state: the financial year on show, by the year it starts in.
  const [year, setYear] = useState(() => financialYearOf(today));
  const query = useAttritionReport(year, hasHrAccess);
  const years = Array.from({ length: today.getFullYear() - FIRST_FINANCIAL_YEAR + 1 }, (_, i) => today.getFullYear() - i);
  const picker = <ToolbarFilterSelect id="attrition-year" className="w-44 min-w-0" aria-label={COPY.year} value={String(year)} onChange={(value) => value && setYear(Number(value))} options={years.map((start) => ({ value: String(start), label: COPY.yearLabel(start) }))} />;

  return (
    <ReportPage title={COPY.title} description={COPY.description} onRefresh={() => void query.refetch()} refreshing={query.isFetching} actions={picker} denied={!hasHrAccess && REPORT_COPY.hrAdminOnly}>
      <ReportState query={query} figures={FIGURES}>
        {(report) => {
          const { overall, reasons, regretted, tenure } = report;
          const unexplained = overall.number_of_exits - reasons.total_count;
          return (
            <>
              <SummaryStrip
                label={COPY.summary}
                items={[
                  { id: "attrition", label: COPY.attrition, value: `${overall.attrition_percent}%` },
                  { id: "retention", label: COPY.retention, value: `${Math.max(0, Math.round((100 - overall.attrition_percent) * 100) / 100)}%` },
                  { id: "exits", label: COPY.exits, value: overall.number_of_exits, hint: unexplained > 0 ? COPY.reasonsUnknown(unexplained) : undefined },
                  { id: "voluntary", label: COPY.voluntary, value: reasons.voluntary_count },
                  { id: "involuntary", label: COPY.involuntary, value: reasons.involuntary_count },
                  { id: "regretted", label: COPY.regretted, value: regretted.total_regretted_exits, hint: overall.number_of_exits ? COPY.regrettedHint(regretted.percent_of_total_attrition) : undefined },
                  { id: "tenure", label: COPY.tenure, value: tenure.average_tenure_days === null ? "—" : COPY.tenureDays(Math.round(tenure.average_tenure_days)), hint: tenure.tenure_unknown_employees ? COPY.tenureUnknown(tenure.tenure_unknown_employees) : undefined },
                ]}
              />
              <AttritionBreakdown report={report} />
            </>
          );
        }}
      </ReportState>
    </ReportPage>
  );
}
