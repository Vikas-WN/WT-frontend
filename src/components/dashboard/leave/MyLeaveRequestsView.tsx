"use client";

import { DateRangeFilter } from "@/components/dashboard/leave/DateRangeFilter";
import { MyRequestList } from "@/components/dashboard/leave/MyRequestList";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { LEAVE_PAGE_COPY } from "@/constants/leavePage";
import type { useClientPagination } from "@/hooks/useClientPagination";

const COPY = LEAVE_PAGE_COPY.requests;

type MyLeaveRequestsViewProps = {
  rows: Array<Record<string, unknown>>;
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  sortId: string;
  onSortChange: (id: string) => void;
  pagination: ReturnType<typeof useClientPagination<Record<string, unknown>>>;
  actionLoading: boolean;
  onRefresh: () => void;
  onEdit: (row: Record<string, unknown>) => void;
  onRevoke: (requestId: string) => void;
  /** Cancel an approved request (until it starts). */
  onCancel?: (requestId: string) => void;
  fromDate: string;
  toDate: string;
  onRangeChange: (from: string, to: string) => void;
  /** The request a link points at. */
  highlightRequestId?: string;
  /** Requests that have just been sent: their rows arrive highlighted. */
  freshIds?: readonly string[];
};

/** Everything a person asked for in these dates, with its status and what can still be done. Leave and work from home share it. */
export function MyLeaveRequestsView(props: MyLeaveRequestsViewProps) {
  const { rows, loading, failed, pagination, actionLoading, fromDate, toDate, onRangeChange } = props;
  const dated = Boolean(fromDate || toDate);
  const clear = () => onRangeChange("", "");
  return (
    <section className="wt-list-workspace" aria-labelledby="my-requests-title" aria-busy={loading}>
      <div className="wt-list-heading">
        <h2 id="my-requests-title" className="text-base font-semibold text-wt-text">{COPY.title}</h2>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <DateRangeFilter from={fromDate} to={toDate} onChange={onRangeChange} />
          {dated ? <Button type="button" variant="ghost" size="sm" onClick={clear}>{COPY.clearDates}</Button> : null}
          <RefreshIconButton onClick={props.onRefresh} disabled={actionLoading} loading={loading} />
        </div>
      </div>
      {/* A refresh keeps the rows on screen; placeholders are for a list with nothing to show yet. */}
      {loading && !rows.length ? (
        <div role="status" aria-label={COPY.loading}><TableRowsSkeleton rows={4} columns={5} /></div>
      ) : failed && !rows.length ? (
        <EmptyState title={COPY.failed} description={COPY.failedHint} action={<Button type="button" variant="outline" onClick={props.onRetry}>{COPY.retry}</Button>} />
      ) : !rows.length ? (
        dated
          ? <EmptyState title={COPY.emptyRange} description={COPY.emptyRangeHint} action={<Button type="button" variant="outline" onClick={clear}>{COPY.clearDates}</Button>} />
          : <EmptyState title={COPY.empty} description={COPY.emptyHint} />
      ) : (
        <MyRequestList {...props} rows={pagination.pageItems} />
      )}
      {rows.length && pagination.showPagination ? (
        <ListPagination page={pagination.page} totalPages={pagination.totalPages} totalItems={pagination.totalItems} rangeStart={pagination.rangeStart} rangeEnd={pagination.rangeEnd} pageSize={pagination.pageSize} pageSizeOptions={pagination.pageSizeOptions} onPageChange={pagination.setPage} onPageSizeChange={pagination.setPageSize} />
      ) : null}
    </section>
  );
}
