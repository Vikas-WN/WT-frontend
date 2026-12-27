"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  WtTable,
  WT_STICKY_TABLE_HEAD_CLASS,
} from "@/components/dashboard/ui/wtTable";
import { ScrollableTable } from "@/components/dashboard/ui/ScrollableTable";
import { TableSortHeader } from "@/components/dashboard/ui/TableSortHeader";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import type { useClientPagination } from "@/hooks/useClientPagination";
import { DatePicker } from "@/components/ui/date-picker";

import {
  formatApprovalStageLabel,
  isEmployeeEditableUserRequest,
  requestFinalStatus,
  requestRejectionReason,
  resolveUserRequestId,
} from "@/utils/userRequest";
import {
  activeSortDirectionForColumn,
  type ListSortOption,
  toggleColumnSort,
} from "@/utils/listSort";
import { filledBadgeClass } from "@/components/dashboard/ui/badgeTones";
import { IconPencil, IconTrash } from "@/components/dashboard/ui/icons";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { Inbox } from "lucide-react";
import { formatUserRequestTypeLabel } from "@/utils/actionToast";
import { Ban } from "lucide-react";
import { DAYS_COLUMN_LABEL } from "@/constants/leaveRequest";
import { REQUEST_REVERSAL_COPY } from "@/constants/requestReversal";
import { useListGlide } from "@/hooks/requests/useListGlide";
import { useNonOptionalHolidayDates } from "@/hooks/leave/useNonOptionalHolidayDates";
import { showWarningToast } from "@/lib/toast";
import { formatLeaveDaysCount } from "@/utils/leaveRequestDisplay";
import { canEmployeeCancelApproved, canHrCancelApproved } from "@/utils/userRequest";

/** Today in the office time zone as yyyy-mm-dd, which is what "starts today or later" is measured against. */
const todayInOfficeZone = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

type SortOption = ListSortOption<Record<string, unknown>>;
type Pagination = ReturnType<typeof useClientPagination<Record<string, unknown>>>;

export function MyLeaveRequestsView({
  rows,
  loading,
  sortId,
  onSortChange,
  sortOptions,
  pagination,
  actionLoading,
  onRefresh,
  onEdit,
  onRevoke,
  onCancel,
  emptyLabel = "No leave requests",
  fromDate,
  toDate,
  onFromDateChange,
  onToDateChange,
  showRequestType = false,
  highlightRequestId = "",
  freshIds,
}: {
  rows: Array<Record<string, unknown>>;
  loading: boolean;
  sortId: string;
  onSortChange: (id: string) => void;
  sortOptions: SortOption[];
  pagination: Pagination;
  actionLoading: boolean;
  onRefresh: () => void;
  onEdit: (row: Record<string, unknown>) => void;
  onRevoke: (requestId: string, requestType: unknown) => void;
  /** Cancel an approved request (until it starts). */
  onCancel?: (requestId: string, requestType: unknown) => void;
  emptyLabel?: string;
  fromDate?: string;
  toDate?: string;
  onFromDateChange?: (v: string) => void;
  onToDateChange?: (v: string) => void;
  showRequestType?: boolean;
  /** Notification deep-link target: highlight and anchor scroll to this request. */
  highlightRequestId?: string;
  /** Requests that have just been sent: their rows arrive highlighted. */
  freshIds?: readonly string[];
}) {
  const holidayDates = useNonOptionalHolidayDates();
  const listRef = useListGlide<HTMLTableSectionElement>(pagination.pageItems.map(resolveUserRequestId).join());
  const columnCount = showRequestType ? 7 : 6;
  return (
    <div className="space-y-0">
      {/* The section around this list carries its title ("My requests"); this row is only the date filter, read as a sentence. */}
      <div className="flex flex-wrap items-center justify-end gap-2 pb-3 text-sm text-wt-text-muted">
        <span>Showing</span>
        <div className="w-40">
          <DatePicker value={fromDate ?? ""} onChange={(v) => onFromDateChange?.(v)} aria-label="Show requests from" />
        </div>
        <span>to</span>
        <div className="w-40">
          <DatePicker value={toDate ?? ""} onChange={(v) => onToDateChange?.(v)} aria-label="Show requests until" />
        </div>
        <RefreshIconButton onClick={onRefresh} disabled={actionLoading} loading={loading} />
      </div>

      <ScrollableTable
        maxHeightClass="max-h-[min(50vh,380px)]"
        className=""
      >
        <WtTable>
          <TableHeader className={`${WT_STICKY_TABLE_HEAD_CLASS} text-[11px] font-semibold tracking-wider text-muted-foreground bg-muted/40`}>
            <TableRow className="hover:bg-transparent h-10">
              <TableHead className="font-semibold px-3">
                <TableSortHeader
                  label="From"
                  activeDirection={activeSortDirectionForColumn(
                    "from", sortId, sortOptions
                  )}
                  sortable
                  onSort={() =>
                    onSortChange(toggleColumnSort("from", sortId, sortOptions))
                  }
                />
              </TableHead>
              <TableHead className="font-semibold px-3">To</TableHead>
              <TableHead className="font-semibold px-3 text-center">{DAYS_COLUMN_LABEL}</TableHead>
              {showRequestType ? <TableHead className="font-semibold px-3">Type</TableHead> : null}
              <TableHead className="font-semibold px-3">Status</TableHead>
              <TableHead className="font-semibold px-3">Comments</TableHead>
              <TableHead className="font-semibold px-3 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody ref={listRef}>
            {/* A refresh keeps the rows on screen; placeholders are for a list with nothing to show yet. */}
            {loading && !rows.length ? (
              Array.from({ length: 5 }).map((_, rowIndex) => (
                <TableRow key={`skeleton-${rowIndex}`}>
                  {Array.from({ length: columnCount }).map((_, colIndex) => (
                    <TableCell key={colIndex} className="px-3 py-2.5">
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : pagination.pageItems.length ? (
              pagination.pageItems.map((row, idx) => {
                const rowRecord = row as Record<string, unknown>;
                const requestId = resolveUserRequestId(rowRecord);
                const finalStatus = requestFinalStatus(rowRecord);
                const canEditOrRevoke = isEmployeeEditableUserRequest(rowRecord);
                const rejectionReason =
                  finalStatus === "REJECTED"
                    ? requestRejectionReason(rowRecord)
                    : null;
                const isHighlighted = Boolean(
                  highlightRequestId && requestId === highlightRequestId
                );
                return (
                    <TableRow
                      key={`${requestId || "req"}-${idx}`}
                      data-leave-request-id={requestId || undefined}
                      data-fresh={freshIds?.includes(requestId) || undefined}
                      className={
                        isHighlighted
                          ? "bg-[var(--wt-brand-soft)]/40 ring-1 ring-inset ring-[var(--wt-brand)]/30"
                          : undefined
                      }
                    >
                    <TableCell className="px-3 py-2.5 whitespace-nowrap text-muted-foreground">
                      {String(
                        row.request_from_date ?? row.requestFromDate ?? "—"
                      )}
                    </TableCell>
                    <TableCell className="px-3 py-2.5 whitespace-nowrap text-muted-foreground">
                      {String(
                        row.request_to_date ?? row.requestToDate ?? "—"
                      )}
                    </TableCell>
                    <TableCell className="px-3 py-2.5 whitespace-nowrap text-center tabular-nums text-muted-foreground">
                      {formatLeaveDaysCount(
                        String(row.request_from_date ?? row.requestFromDate ?? ""),
                        String(row.request_to_date ?? row.requestToDate ?? ""),
                        Boolean(row.is_half_day ?? row.isHalfDay ?? false),
                        holidayDates
                      )}
                    </TableCell>
                    {showRequestType ? (
                      <TableCell className="px-3 py-2.5 whitespace-nowrap text-muted-foreground">
                        {formatUserRequestTypeLabel(row.request_type ?? row.requestType)}
                      </TableCell>
                    ) : null}
                    <TableCell className="px-3 py-2.5 whitespace-nowrap">
                      <div className="wt-request-status flex flex-col items-start gap-1">
                        <Badge
                          className={
                            finalStatus === "APPROVED"
                              ? `rounded-full border-0 font-normal ${filledBadgeClass("success")}`
                              : finalStatus === "REJECTED"
                                ? `rounded-full border-0 font-normal ${filledBadgeClass("danger")}`
                                : "rounded-full border-0 font-normal bg-muted/60 text-muted-foreground"
                          }
                        >
                          {formatApprovalStageLabel(finalStatus)}
                        </Badge>
                        {rejectionReason ? (
                          <p
                            className="max-w-[14rem] truncate text-xs text-rose-700/90"
                            title={rejectionReason}
                          >
                            {rejectionReason}
                          </p>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-2.5 max-w-[200px] truncate text-muted-foreground">
                      {String(row.comments ?? "—")}
                    </TableCell>
                    <TableCell className="px-3 py-2.5 text-right">
                      {canEditOrRevoke ? (
                        <div className="inline-flex items-center justify-end gap-0.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            type="button"
                            disabled={actionLoading || !requestId}
                            onClick={() => onEdit(row)}
                            className="text-muted-foreground hover:text-foreground"
                            title="Edit"
                          >
                            <IconPencil className="size-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={actionLoading || !requestId}
                            onClick={() =>
                              onRevoke(requestId, row.request_type ?? row.requestType)
                            }
                            className="text-muted-foreground hover:text-destructive"
                            title="Revoke"
                          >
                            <IconTrash className="size-4" />
                          </Button>
                        </div>
                      ) : onCancel && canEmployeeCancelApproved(row, todayInOfficeZone()) ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          disabled={actionLoading || !requestId}
                          onClick={() => onCancel(requestId, row.request_type ?? row.requestType)}
                          className="border-rose-600/30 text-rose-700 hover:bg-rose-500/10 dark:text-rose-300"
                        >
                          <Ban className="size-3" aria-hidden /> {REQUEST_REVERSAL_COPY.cancel}
                        </Button>
                      ) : canHrCancelApproved(row) ? (
                        // Looks disabled but stays hoverable and clickable, so the reason is always reachable.
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-disabled
                          aria-label={REQUEST_REVERSAL_COPY.contactHr}
                          title={REQUEST_REVERSAL_COPY.contactHr}
                          onClick={() => showWarningToast(REQUEST_REVERSAL_COPY.contactHr, "contact-hr-to-cancel")}
                          className="cursor-not-allowed text-muted-foreground/40 hover:bg-transparent hover:text-muted-foreground/40"
                        >
                          <IconTrash className="size-4" />
                        </Button>
                      ) : (
                        <span className="text-muted-foreground/50">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columnCount}
                  className="h-[200px] text-center align-middle"
                >
                  <div className="flex flex-col items-center gap-2">
                    <Inbox className="size-8 text-muted-foreground/40" />
                    <span className="text-sm text-muted-foreground">
                      {rows.length ? "No requests match your search." : fromDate && toDate ? `${emptyLabel} between ${fromDate} and ${toDate}.` : emptyLabel}
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </WtTable>
      </ScrollableTable>
      {pagination.totalItems > 0 ? (
        <div className="border-t border-border/50 px-0 py-3">
          <ListPagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalItems}
            rangeStart={pagination.rangeStart}
            rangeEnd={pagination.rangeEnd}
            pageSize={pagination.pageSize}
            pageSizeOptions={pagination.pageSizeOptions}
            onPageChange={pagination.setPage}
            onPageSizeChange={pagination.setPageSize}
          />
        </div>
      ) : null}
    </div>
  );
}
