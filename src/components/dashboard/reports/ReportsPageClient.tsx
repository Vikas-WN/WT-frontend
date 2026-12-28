"use client";

import { useEffect, type ComponentType } from "react";

import { useDashboardNav } from "@/components/dashboard/DashboardNavContext";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { AttritionRetentionReports } from "@/components/reports/AttritionRetentionReports";
import { BenchReport } from "@/components/reports/BenchReport";
import { BgvReport } from "@/components/reports/BgvReport";
import { ContractReport } from "@/components/reports/ContractReport";
import { EngagementReport } from "@/components/reports/EngagementReport";
import { SkillReport } from "@/components/reports/SkillReport";
import { UtilizationReport } from "@/components/reports/UtilizationReport";
import { WorkforceReport } from "@/components/reports/WorkforceReport";
import { REPORT_COPY as COPY } from "@/constants/reports";

/** The report of each route, by the section ids of `constants/routes.ts`. */
const REPORTS: Record<string, ComponentType> = {
  "reports-workforce": WorkforceReport,
  "reports-section-2": UtilizationReport,
  "reports-bench": BenchReport,
  "reports-section-3": AttritionRetentionReports,
  "reports-section-4": SkillReport,
  "reports-section-5": EngagementReport,
  "reports-section-6": ContractReport,
  "reports-section-7": BgvReport,
};

export function ReportsPageClient() {
  const { activeSection, setExpandedSection } = useDashboardNav();
  const { hasHrAccess } = useDashboardAccess();

  // Keeps the Reports group of the menu open while one of its pages is.
  useEffect(() => {
    if (hasHrAccess && activeSection.startsWith("reports-")) setExpandedSection("reports");
  }, [activeSection, hasHrAccess, setExpandedSection]);

  const Report = REPORTS[activeSection];
  return Report ? <Report /> : <EmptyState title={COPY.chooseTitle} description={COPY.chooseHint} />;
}
