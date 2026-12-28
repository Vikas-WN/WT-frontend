import { ReportPage } from "@/components/reports/parts/ReportPage";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ENGAGEMENT_COPY as COPY } from "@/constants/reports";

/** There is no engagement data in the API yet, and the page says so. */
export function EngagementReport() {
  return (
    <ReportPage title={COPY.title} description={COPY.description}>
      <EmptyState title={COPY.empty} description={COPY.hint} />
    </ReportPage>
  );
}
