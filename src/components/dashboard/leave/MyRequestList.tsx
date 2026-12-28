"use client";

import { LeaveRequestStatusBadge } from "@/components/dashboard/leave/LeaveRequestStatusBadge";
import { MyRequestActions } from "@/components/dashboard/leave/MyRequestActions";
import { ariaSort, TableSortHeader } from "@/components/dashboard/ui/TableSortHeader";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { daysText, LEAVE_PAGE_COPY } from "@/constants/leavePage";
import { DAYS_COLUMN_LABEL } from "@/constants/leaveRequest";
import { useNonOptionalHolidayDates } from "@/hooks/leave/useNonOptionalHolidayDates";
import { useListGlide } from "@/hooks/requests/useListGlide";
import { cn } from "@/lib/utils";
import { formatUserRequestTypeLabel } from "@/utils/actionToast";
import { formatLeaveDateRange, formatLeaveDaysCount } from "@/utils/leaveRequestDisplay";
import { activeSortDirectionForColumn, LEAVE_REQUEST_SORT_OPTIONS, toggleColumnSort } from "@/utils/listSort";
import { requestFinalStatus, requestRejectionReason, resolveUserRequestId } from "@/utils/userRequest";

const COPY = LEAVE_PAGE_COPY.requests;
type Row = Record<string, unknown>;

type MyRequestListProps = {
  rows: Row[];
  sortId: string;
  onSortChange: (id: string) => void;
  actionLoading: boolean;
  onEdit: (row: Row) => void;
  onRevoke: (requestId: string) => void;
  onCancel?: (requestId: string) => void;
  highlightRequestId?: string;
  freshIds?: readonly string[];
};

function readRow(row: Row, holidays: ReadonlySet<string>) {
  const from = String(row.request_from_date ?? row.requestFromDate ?? "");
  const to = String(row.request_to_date ?? row.requestToDate ?? "");
  const status = requestFinalStatus(row);
  return {
    id: resolveUserRequestId(row),
    dates: formatLeaveDateRange(from, to),
    days: formatLeaveDaysCount(from, to, Boolean(row.is_half_day ?? row.isHalfDay ?? false), holidays),
    type: formatUserRequestTypeLabel(row.request_type ?? row.requestType),
    status,
    reason: status === "REJECTED" ? requestRejectionReason(row) : null,
    comments: String(row.comments ?? "").trim(),
  };
}

function Status({ row, status, reason }: { row: Row; status: string; reason: string | null }) {
  return (
    <div className="flex flex-col items-start gap-1">
      <LeaveRequestStatusBadge status={status} request={row} />
      {reason ? <p className="max-w-72 text-xs whitespace-normal text-wt-text-muted [overflow-wrap:anywhere]">{COPY.reason}: {reason}</p> : null}
    </div>
  );
}

/** A table from tablet width, records on a phone. */
export function MyRequestList({ rows, sortId, onSortChange, highlightRequestId, freshIds, actionLoading, onEdit, onRevoke, onCancel }: MyRequestListProps) {
  const holidays = useNonOptionalHolidayDates();
  const order = rows.map(resolveUserRequestId).join();
  const tableRef = useListGlide<HTMLTableSectionElement>(order);
  const items = rows.map((row, index) => ({ row, key: `${resolveUserRequestId(row) || "req"}-${index}`, view: readRow(row, holidays) }));
  const direction = activeSortDirectionForColumn("from", sortId, LEAVE_REQUEST_SORT_OPTIONS);
  const rowProps = (id: string) => ({ "data-leave-request-id": id || undefined, "data-fresh": freshIds?.includes(id) || undefined });
  const marked = (id: string) => Boolean(highlightRequestId) && id === highlightRequestId && "bg-wt-brand-soft ring-1 ring-inset ring-wt-brand";
  const actions = (row: Row, dates: string) => <MyRequestActions row={row} dates={dates} disabled={actionLoading} onEdit={onEdit} onRevoke={onRevoke} onCancel={onCancel} />;

  return (
    <>
      <div className="overflow-x-auto max-md:hidden">
        <WtTable>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead aria-sort={ariaSort(direction)}><TableSortHeader label={COPY.dates} activeDirection={direction} sortable onSort={() => onSortChange(toggleColumnSort("from", sortId, LEAVE_REQUEST_SORT_OPTIONS))} /></TableHead>
              <TableHead className="text-right">{DAYS_COLUMN_LABEL}</TableHead>
              <TableHead>{COPY.type}</TableHead>
              <TableHead>{COPY.status}</TableHead>
              <TableHead>{COPY.comments}</TableHead>
              <TableHead className="text-right">{COPY.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody ref={tableRef}>
            {items.map(({ row, key, view }) => (
              <TableRow key={key} {...rowProps(view.id)} className={cn("wt-request-row", marked(view.id))}>
                <TableCell className="font-medium text-wt-text tabular-nums">{view.dates}</TableCell>
                <TableCell className="text-right tabular-nums">{view.days}</TableCell>
                <TableCell>{view.type}</TableCell>
                <TableCell><Status row={row} status={view.status} reason={view.reason} /></TableCell>
                <TableCell className="max-w-72 whitespace-normal"><span className="line-clamp-2 [overflow-wrap:anywhere]">{view.comments || "—"}</span></TableCell>
                <TableCell className="max-w-56 text-right">{actions(row, view.dates)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </WtTable>
      </div>
      <ul className="wt-record-list md:hidden">
        {items.map(({ row, key, view }) => (
          <li key={key} {...rowProps(view.id)} className={cn("wt-record-card wt-request-row space-y-2", marked(view.id))}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-wt-text tabular-nums">{view.dates}</p>
                <p className="text-xs text-wt-text-muted">{view.type} · {daysText(view.days)}</p>
              </div>
              <Status row={row} status={view.status} reason={view.reason} />
            </div>
            {view.comments ? <p className="text-sm text-wt-text-muted [overflow-wrap:anywhere]">{view.comments}</p> : null}
            {actions(row, view.dates)}
          </li>
        ))}
      </ul>
    </>
  );
}
