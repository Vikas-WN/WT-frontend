"use client";

import { useMemo, useState } from "react";
import { LeaveRequestDetailPanel } from "@/components/dashboard/leave/LeaveRequestDetailPanel";
import { TeamRequestActions } from "@/components/dashboard/leave/TeamRequestActions";
import { TeamRequestList } from "@/components/dashboard/leave/TeamRequestList";
import { UserRequestRejectDialog } from "@/components/dashboard/leave/UserRequestRejectDialog";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button } from "@/components/ui/button";
import { TEAM_LEAVE_COPY as COPY } from "@/constants/leavePage";
import type { LeaveAccess } from "@/hooks/leave/useLeaveAccess";
import { useJumpToHighlight } from "@/hooks/leave/useLeaveHighlight";
import { useNonOptionalHolidayDates } from "@/hooks/leave/useNonOptionalHolidayDates";
import type { TeamLeave } from "@/hooks/leave/useTeamLeaveRequests";
import { useAccountManagerEmails } from "@/hooks/useAccountManagerEmails";
import { useClientPagination } from "@/hooks/useClientPagination";
import type { LeaveRequestDetailView } from "@/types/leaveRequestDetail";
import { USER_REQUEST_FILTER_TYPE_OPTIONS } from "@/utils/actionToast";
import { teamLeaveRowView, type TeamStatusFilter } from "@/utils/teamLeaveRow";
import { DateRangeFilter } from "./DateRangeFilter";

const NOBODY = new Set<string>();

/** The approval inbox: who asks for what and when, with the decision in the row. */
export function TeamRequestsView({ team, access, busy, highlightId }: { team: TeamLeave; access: LeaveAccess; busy: boolean; highlightId: string }) {
  const { filters, setFilters, review } = team;
  const { data: accountManagerEmails = NOBODY } = useAccountManagerEmails(true);
  const holidayDates = useNonOptionalHolidayDates();
  // UI state: the request open beside the list, by number so that it follows the row's latest status.
  const [openId, setOpenId] = useState("");
  const pagination = useClientPagination(team.rows, {
    resetKeys: [team.sortId, team.search, team.scope, team.status, filters.fromDate, filters.toDate, filters.requestType],
  });
  useJumpToHighlight(highlightId, team.rows, pagination);

  const views = useMemo(
    () => pagination.pageItems.map((row) => teamLeaveRowView(row, { access, accountManagerEmails, holidayDates })),
    [pagination.pageItems, access, accountManagerEmails, holidayDates]
  );
  const opened = views.find((view) => view.requestId && view.requestId === openId) ?? null;
  const activeFilters = [team.status !== "ALL", filters.requestType !== "ALL", filters.fromDate, filters.toDate].filter(Boolean).length;
  const narrowed = activeFilters > 0 || Boolean(team.search.trim());

  const actions = (view: LeaveRequestDetailView) => (
    <TeamRequestActions
      view={view}
      access={access}
      disabled={busy || !view.requestId || review.updatingId === view.requestId}
      onApprove={() => void review.approve(view.requestId, view.requestType)}
      onReject={() => review.openReject(view.requestId, view.requestType)}
      onChanged={() => team.forgetDecision(view.requestId)}
    />
  );

  return (
    <section className="wt-list-workspace" aria-label={COPY.list} aria-busy={team.loading}>
      <ListToolbar
        search={<SearchInput id="team-request-search" value={team.search} onChange={team.setSearch} placeholder={COPY.search} aria-label={COPY.search} />}
        activeFilters={activeFilters}
        filters={
          <>
            <ToolbarFilterSelect className="min-w-0 sm:w-36" id="team-request-status" aria-label={COPY.status} value={team.status} options={[...COPY.statuses]} onChange={(value) => team.setStatus(value as TeamStatusFilter)} />
            <ToolbarFilterSelect className="min-w-0 sm:w-44" id="team-request-type" aria-label={COPY.type} value={filters.requestType} options={[...USER_REQUEST_FILTER_TYPE_OPTIONS]} onChange={(value) => setFilters((prev) => ({ ...prev, requestType: value || "ALL" }))} />
            <DateRangeFilter from={filters.fromDate} to={filters.toDate} onChange={(from, to) => setFilters((prev) => ({ ...prev, fromDate: from, toDate: to }))} />
            {narrowed ? <Button variant="ghost" size="sm" type="button" onClick={team.clearFilters}>{COPY.clear}</Button> : null}
          </>
        }
        count={team.loading && !team.rows.length ? undefined : COPY.count(team.rows.length)}
      />
      {team.loading && !team.rows.length ? (
        <div role="status" aria-label={COPY.loading}><TableRowsSkeleton rows={8} columns={6} /></div>
      ) : team.failed ? (
        <EmptyState title={COPY.failed} description={COPY.failedHint} action={<Button variant="outline" onClick={team.retry}>{COPY.retry}</Button>} />
      ) : !views.length ? (
        narrowed
          ? <EmptyState title={COPY.noMatch} description={COPY.noMatchHint} action={<Button variant="outline" onClick={team.clearFilters}>{COPY.clear}</Button>} />
          : <EmptyState title={COPY.empty} description={COPY.emptyHint} />
      ) : (
        <TeamRequestList views={views} sortId={team.sortId} onSortChange={team.setSortId} highlightId={highlightId} stampOf={review.stampOf} onOpen={setOpenId} actions={actions} />
      )}
      {team.truncated ? <p role="status" className="border-t border-wt-border px-4 py-2 text-xs text-wt-warning">{COPY.truncated(team.loadedCount.toLocaleString())}</p> : null}
      {views.length && pagination.showPagination ? (
        <ListPagination page={pagination.page} totalPages={pagination.totalPages} totalItems={pagination.totalItems} rangeStart={pagination.rangeStart} rangeEnd={pagination.rangeEnd} pageSize={pagination.pageSize} pageSizeOptions={pagination.pageSizeOptions} onPageChange={pagination.setPage} onPageSizeChange={pagination.setPageSize} />
      ) : null}
      <LeaveRequestDetailPanel
        view={opened}
        busy={busy}
        onClose={() => setOpenId("")}
        onApprove={(view) => { setOpenId(""); void review.approve(view.requestId, view.requestType); }}
        onReject={(view) => { setOpenId(""); review.openReject(view.requestId, view.requestType); }}
      />
      <UserRequestRejectDialog {...review.reject} description={COPY.rejectDescription} reasonPlaceholder={COPY.rejectPlaceholder} confirmLabel={COPY.reject} confirmingLabel={COPY.rejecting} loading={busy} />
    </section>
  );
}
