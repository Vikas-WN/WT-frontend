import { AllocationTimeline } from "@/components/dashboard/allocation/AllocationTimeline";
import { ShareRing } from "@/components/dashboard/allocation/ShareRing";
import type { MyAllocationRow } from "@/hooks/allocation/useMyAllocationsDetail";
import { allocationTimeline } from "@/utils/allocationTimeline";
import { known, percentOf } from "@/utils/myAllocations";
import { formatRoleDisplayValue } from "@/utils/roles";
import { formatUiStatusLabel } from "@/utils/statusLabel";

/** My role, share, billing and dates on one project. Only the role for people who may not see the rest. */
export function MyAllocationLine({ row, hideOperationalDetails }: { row: MyAllocationRow; hideOperationalDetails: boolean }) {
  const start = known(row.startDate);
  const end = known(row.endDate);
  const billing = known(row.billingStatus) && formatUiStatusLabel(row.billingStatus);
  const role = known(formatRoleDisplayValue(row.role));
  if (hideOperationalDetails) return role ? <p className="text-sm text-wt-text-muted">{role}</p> : null;
  return (
    <div className="grid items-center gap-x-8 gap-y-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="flex min-w-0 items-center gap-3">
        <ShareRing percent={percentOf(row.allocatedPercent)} className="shrink-0" />
        <span className="truncate text-sm text-wt-text-muted">{[role, billing].filter(Boolean).join(" · ")}</span>
      </div>
      <AllocationTimeline start={start} end={end} timeline={allocationTimeline(start, end)} />
    </div>
  );
}
