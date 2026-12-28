import { RequestStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { HALF_DAY_SUFFIX } from "@/constants/leaveRequest";
import { formatUserRequestTypeLabel } from "@/utils/actionToast";
import type { HomeLeaveRequestItem } from "@/utils/homeLeaveRequests";
import { formatShortRange } from "@/utils/shortDateRange";

/** One of my requests: dates, kind and where it stands. */
export function LeaveRequestRow({ item }: { item: HomeLeaveRequestItem }) {
  return (
    <li className="flex items-center gap-3 py-2">
      <span className="min-w-0 flex-1 truncate text-sm text-wt-text">
        <span className="font-medium">{formatShortRange(item.start, item.end)}{item.isHalfDay ? HALF_DAY_SUFFIX : ""}</span>
        <span className="ml-2 text-wt-text-muted">{formatUserRequestTypeLabel(item.type)}</span>
      </span>
      <RequestStatusBadge status={item.status} className="shrink-0" />
    </li>
  );
}
