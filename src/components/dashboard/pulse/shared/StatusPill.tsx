import { statusMeta } from "@/components/dashboard/pulse/shared/submissionStatus";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import type { MonthlySubmissionReviewStatus } from "@/types/kpi";

export function StatusPill({ status, className }: { status: MonthlySubmissionReviewStatus | null | undefined; className?: string }) {
  const meta = statusMeta(status);
  return <WtStatusBadge tone={meta.tone} className={className}>{meta.label}</WtStatusBadge>;
}
