import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { BUG_SEVERITY_OPTIONS, BUG_SEVERITY_TONE, BUG_STATUS_OPTIONS, BUG_STATUS_TONE } from "@/constants/bugReports";
import type { BugSeverity, BugStatus } from "@/types/bugReport";

export function BugStatusBadge({ status }: { status: BugStatus }) {
  return <WtStatusBadge tone={BUG_STATUS_TONE[status]}>{BUG_STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status}</WtStatusBadge>;
}

export function BugSeverityBadge({ severity }: { severity: BugSeverity }) {
  return <WtStatusBadge tone={BUG_SEVERITY_TONE[severity]}>{BUG_SEVERITY_OPTIONS.find((option) => option.value === severity)?.label ?? severity}</WtStatusBadge>;
}
