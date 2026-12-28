"use client";

import { useState } from "react";

import { UserRequestRejectDialog } from "@/components/dashboard/leave/UserRequestRejectDialog";
import { ExtensionRecord, ExtensionTableRow, type ExtensionRowProps } from "@/components/dashboard/sections/extension/ExtensionRow";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { TableBody, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { Button } from "@/components/ui/button";
import { EXTENSION_COPY as COPY, EXTENSION_STATUSES } from "@/constants/allocationExtension";
import type { ExtensionRequests } from "@/hooks/dashboard/useExtensionRequests";
import type { AllocationExtensionRequestRow, AllocationExtensionRequestStatus } from "@/services/hrms.service";
import { formatUiStatusLabel } from "@/utils/statusLabel";

const ALL = "ALL";
const STATUS_OPTIONS = [{ value: ALL, label: COPY.allStatuses }, ...EXTENSION_STATUSES.map((value) => ({ value, label: formatUiStatusLabel(value) }))];
const COLUMNS = [COPY.person, COPY.project, COPY.currentEnd, COPY.requestedEnd, COPY.reason, COPY.status];

export function ExtensionList({ requests, isReviewer }: { requests: ExtensionRequests; isReviewer: boolean }) {
  const { query, decide, search, setSearch, status, setStatus, page, setPage, pageSize, setPageSize, filtered, clear } = requests;
  // UI state: the request being rejected, with the reason as typed.
  const [rejecting, setRejecting] = useState<{ id: number; reason: string } | null>(null);
  const { rows = [], total = 0, totalPages = 1 } = query.data ?? {};
  const saving = decide.isPending ? decide.variables : null;
  const rowProps = (row: AllocationExtensionRequestRow): ExtensionRowProps => ({
    row,
    isReviewer,
    saving: saving?.id === row.id ? saving.next : null,
    onApprove: () => decide.mutate({ id: row.id, next: "APPROVED" }),
    onReject: () => setRejecting({ id: row.id, reason: "" }),
  });
  const reject = () => rejecting?.reason.trim() && decide.mutate({ id: rejecting.id, next: "REJECTED", message: rejecting.reason.trim() }, { onSuccess: () => setRejecting(null) });

  const body = rows.length ? (
    <>
      <div className="hidden overflow-x-auto md:block" tabIndex={0} role="group" aria-label={COPY.list}>
        <WtTable aria-label={COPY.list}>
          <TableHeader>
            <TableRow>
              {COLUMNS.map((label) => <TableHead key={label} scope="col">{label}</TableHead>)}
              {isReviewer ? <TableHead scope="col">{COPY.requestedBy}</TableHead> : null}
              {isReviewer ? <TableHead scope="col" className="text-right">{COPY.actions}</TableHead> : null}
            </TableRow>
          </TableHeader>
          <TableBody>{rows.map((row) => <ExtensionTableRow key={row.id} {...rowProps(row)} />)}</TableBody>
        </WtTable>
      </div>
      <ul className="wt-record-list md:hidden" aria-label={COPY.list}>{rows.map((row) => <ExtensionRecord key={row.id} {...rowProps(row)} />)}</ul>
      <div className="wt-data-pagination">
        <ListPagination page={page} totalPages={totalPages} totalItems={total} rangeStart={page * pageSize + 1} rangeEnd={Math.min(total, (page + 1) * pageSize)} pageSize={pageSize} loading={query.isFetching} onPageChange={setPage} onPageSizeChange={setPageSize} />
      </div>
    </>
  ) : query.isPending ? (
    <TableRowsSkeleton rows={6} columns={6} />
  ) : query.isError ? (
    <EmptyState title={COPY.loadFailed} description={COPY.loadFailedHint} action={<Button type="button" variant="outline" onClick={() => void query.refetch()}>{COPY.retry}</Button>} />
  ) : filtered ? (
    <EmptyState title={COPY.noMatches} description={COPY.noMatchesHint} action={<Button type="button" variant="outline" onClick={clear}>{COPY.clearFilters}</Button>} />
  ) : (
    <EmptyState title={COPY.empty} description={COPY.emptyHint} />
  );

  return (
    <section aria-label={COPY.list} className="wt-list-workspace">
      <ListToolbar
        search={<SearchInput id="extension-search" value={search} onChange={setSearch} placeholder={COPY.search} aria-label={COPY.search} />}
        filters={isReviewer ? <ToolbarFilterSelect id="extension-status" className="w-full min-w-0 sm:w-44" aria-label={COPY.status} value={status || ALL} onChange={(value) => setStatus(EXTENSION_STATUSES.includes(value as AllocationExtensionRequestStatus) ? (value as AllocationExtensionRequestStatus) : "")} options={STATUS_OPTIONS} /> : undefined}
        activeFilters={status ? 1 : 0}
        count={query.data ? COPY.count(total) : undefined}
      />
      {body}
      <UserRequestRejectDialog open={rejecting !== null} title={COPY.rejectTitle} description={COPY.rejectText} reason={rejecting?.reason ?? ""} onReasonChange={(reason) => setRejecting((current) => current && { ...current, reason })} onCancel={() => setRejecting(null)} onConfirm={reject} confirmLabel={COPY.reject} confirmingLabel={COPY.rejecting} confirmDisabled={!rejecting?.reason.trim()} loading={saving?.next === "REJECTED"} />
    </section>
  );
}
