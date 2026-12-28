import { AllocationTimeline } from "@/components/dashboard/allocation/AllocationTimeline";
import type { MyAllocationRow } from "@/hooks/allocation/useMyAllocationsDetail";
import { allocationTimeline } from "@/utils/allocationTimeline";
import { known } from "@/utils/myAllocations";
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
    <div className="grid items-center gap-x-6 gap-y-2 sm:grid-cols-2">
      <p className="min-w-0 text-sm text-wt-text-muted">
        <span className="mr-2 font-medium tabular-nums text-wt-text">{row.allocatedPercent}</span>
        {[role, billing].filter(Boolean).join(" · ")}
      </p>
      <AllocationTimeline start={start} end={end} timeline={allocationTimeline(start, end)} />
    </div>
  );
}
