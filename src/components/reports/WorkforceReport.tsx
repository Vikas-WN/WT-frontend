"use client";

import { useState } from "react";

import { BillingTab, ExperienceTab, HeadcountTab } from "@/components/reports/WorkforceTabs";
import { ReportPage } from "@/components/reports/parts/ReportPage";
import { ReportState } from "@/components/reports/parts/ReportState";
import { PageTabs } from "@/components/dashboard/ui/PageTabs";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { REPORT_COPY, WORKFORCE_COPY as COPY } from "@/constants/reports";
import { useWorkforceReport } from "@/hooks/reports/useHrReports";
import { sumBy } from "@/utils/reports/groupReport";

const TABS = [
  { value: "headcount", label: COPY.tabHeadcount },
  { value: "billing", label: COPY.tabBilling },
  { value: "experience", label: COPY.tabExperience },
] as const;
const FIGURES = [COPY.people, COPY.departments, COPY.billed, COPY.unbilled] as const;

/** How many people there are, how they are billed and how experienced they are. */
export function WorkforceReport() {
  const { hasHrAccess } = useDashboardAccess();
  const query = useWorkforceReport(hasHrAccess);
  // UI state: which of the three lists is open.
  const [tab, setTab] = useState<string>(TABS[0].value);

  return (
    <ReportPage title={COPY.title} description={COPY.description} onRefresh={() => void query.refetch()} refreshing={query.isFetching} denied={!hasHrAccess && REPORT_COPY.hrAdminOnly}>
      <ReportState query={query} figures={FIGURES}>
        {({ headcount, billing, experience }) => {
          const total = headcount.reduce((sum, row) => sum + row.total_headcount, 0);
          const billed = billing.reduce((sum, row) => sum + row.billed_count, 0);
          const unbilled = billing.reduce((sum, row) => sum + row.unbilled_count, 0);
          const share = (value: number) => (billed + unbilled ? COPY.ofRoles(Math.round((value / (billed + unbilled)) * 100)) : undefined);
          return (
            <>
              <SummaryStrip
                label={COPY.summary}
                items={[
                  { id: "people", label: COPY.people, value: total },
                  { id: "departments", label: COPY.departments, value: sumBy(headcount, (row) => row.department).length },
                  { id: "billed", label: COPY.billed, value: billed, hint: share(billed) },
                  { id: "unbilled", label: COPY.unbilled, value: unbilled, hint: share(unbilled) },
                ]}
              />
              <PageTabs aria-label={COPY.title} value={tab} onValueChange={setTab} items={TABS} />
              {tab === "headcount" ? <HeadcountTab rows={headcount} /> : tab === "billing" ? <BillingTab rows={billing} /> : <ExperienceTab rows={experience} />}
            </>
          );
        }}
      </ReportState>
    </ReportPage>
  );
}
