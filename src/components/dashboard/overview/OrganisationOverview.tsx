import Link from "next/link";
import type { ReactNode } from "react";

import { OverviewAttention } from "@/components/dashboard/overview/OverviewAttention";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { ContractTable } from "@/components/reports/ContractReport";
import { ReportState } from "@/components/reports/parts/ReportState";
import { UtilizationTable } from "@/components/reports/UtilizationReport";
import { OVERVIEW_COPY as COPY } from "@/constants/overview";
import { ATTRITION_COPY } from "@/constants/reports";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { OverviewOrganisation } from "@/hooks/dashboard/useOverview";
import { financialYearOf } from "@/utils/reports/groupReport";

const UNKNOWN = "—";

/** A table with the way to the full report under it. */
function WithReport({ href, link, children }: { href: string; link: string; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1.5">
      {children}
      <Link href={href} className="inline-flex min-h-6 items-center text-sm font-medium text-wt-brand hover:underline">{link}</Link>
    </div>
  );
}

/** HR and Admin: the organisation today, its exceptions, then where people's time goes and on what contracts. */
export function OrganisationOverview({ people, timelogs, organisation, isHr }: { people: number | null; timelogs: number | null; organisation: OverviewOrganisation; isHr: boolean }) {
  const { attendance, utilization, attrition, contracts, today } = organisation;
  const place = attendance.data;
  const used = utilization.data?.total;
  return (
    <>
      <SummaryStrip
        label={COPY.summary}
        items={[
          { id: "people", label: COPY.people, value: people ?? UNKNOWN, hint: COPY.peopleHint },
          { id: "office", label: COPY.office, value: place?.office.count ?? UNKNOWN, hint: COPY.today },
          { id: "remote", label: COPY.remote, value: place?.work_from_home.count ?? UNKNOWN, hint: COPY.today },
          { id: "leave", label: COPY.leave, value: place?.on_leave.count ?? UNKNOWN, hint: COPY.today },
          { id: "utilization", label: COPY.utilization, value: used ? `${used.utilization_percent}%` : UNKNOWN, hint: COPY.utilizationHint },
          { id: "attrition", label: COPY.attrition, value: attrition.data ? `${attrition.data.overall.attrition_percent}%` : UNKNOWN, hint: ATTRITION_COPY.yearLabel(financialYearOf(today)) },
          { id: "timelogs", label: COPY.timelogs, value: timelogs ?? UNKNOWN },
        ]}
      />
      <OverviewAttention organisation={organisation} isHr={isHr} />
      <div className="space-y-4">
        <WithReport href={DASHBOARD_ROUTES["reports-section-2"]} link={COPY.utilizationLink}>
          <ReportState query={utilization}>{({ departments, total }) => <UtilizationTable departments={departments} total={total} />}</ReportState>
        </WithReport>
        <WithReport href={DASHBOARD_ROUTES["reports-section-6"]} link={COPY.contractLink}>
          <ReportState query={contracts}>{({ types, total }) => <ContractTable types={types} total={total} />}</ReportState>
        </WithReport>
      </div>
    </>
  );
}
