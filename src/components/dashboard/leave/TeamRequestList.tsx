"use client";

import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import type { ReactNode } from "react";
import { LeaveRequestStatusBadge } from "@/components/dashboard/leave/LeaveRequestStatusBadge";
import { filledBadgeClass } from "@/components/dashboard/ui/badgeTones";
import { ariaSort, TableSortHeader } from "@/components/dashboard/ui/TableSortHeader";
import { LINK_CLASS } from "@/components/dashboard/ui/uiLayout";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { daysText, TEAM_LEAVE_COPY as COPY } from "@/constants/leavePage";
import { LEAVE_DECIDED_BY_SECONDARY_LABEL } from "@/constants/leaveRequest";
import { cn } from "@/lib/utils";
import type { LeaveRequestDetailView } from "@/types/leaveRequestDetail";
import { leaveDecidedBySecondary } from "@/utils/leaveManagerDisplay";
import { activeSortDirectionForColumn, LEAVE_REQUEST_SORT_OPTIONS, toggleColumnSort } from "@/utils/listSort";

type TeamRequestListProps = {
  views: LeaveRequestDetailView[];
  sortId: string;
  onSortChange: (id: string) => void;
  highlightId: string;
  /** The decision just taken on a request, while its row is marked. */
  stampOf: (requestId: string) => string | undefined;
  onOpen: (requestId: string) => void;
  actions: (view: LeaveRequestDetailView) => ReactNode;
};

const HIGHLIGHT_CLASS = "bg-wt-brand-soft ring-1 ring-inset ring-wt-brand";

function PersonButton({ view, onOpen }: { view: LeaveRequestDetailView; onOpen: (requestId: string) => void }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <PersonFace name={view.employee} who={personKey({ email: view.email })} />
      <button type="button" disabled={!view.requestId} aria-label={COPY.open(view.employee)} className={cn(LINK_CLASS, "min-h-6 cursor-pointer text-left [overflow-wrap:anywhere]")} onClick={() => onOpen(view.requestId)}>{view.employee}</button>
      {view.isAccountManager ? <span className={filledBadgeClass("neutral")} title={COPY.accountManager}>AM</span> : null}
    </span>
  );
}

function Status({ view }: { view: LeaveRequestDetailView }) {
  const status = view.status || view.managerStatus;
  return (
    <span className="flex flex-col items-start gap-0.5">
      {status ? <LeaveRequestStatusBadge status={status} request={view.request} /> : "—"}
      {view.request && leaveDecidedBySecondary(view.request) ? <span className="text-xs text-wt-text-muted">{LEAVE_DECIDED_BY_SECONDARY_LABEL}</span> : null}
    </span>
  );
}

function Note({ view }: { view: LeaveRequestDetailView }) {
  return (
    <>
      <span className="line-clamp-2 [overflow-wrap:anywhere]">{view.employeeComments || "—"}</span>
      {view.managerReason ? <span className="mt-0.5 line-clamp-2 text-wt-danger [overflow-wrap:anywhere]">{COPY.rejected}: {view.managerReason}</span> : null}
    </>
  );
}

/** A table from tablet width, records on a phone. The person's name opens the request; the row itself is not a control. */
export function TeamRequestList({ views, sortId, onSortChange, highlightId, stampOf, onOpen, actions }: TeamRequestListProps) {
  const sortHead = (column: string, label: string) => {
    const direction = activeSortDirectionForColumn(column, sortId, LEAVE_REQUEST_SORT_OPTIONS);
    return (
      <TableHead aria-sort={ariaSort(direction)}>
        <TableSortHeader label={label} activeDirection={direction} sortable onSort={() => onSortChange(toggleColumnSort(column, sortId, LEAVE_REQUEST_SORT_OPTIONS))} />
      </TableHead>
    );
  };
  const rowProps = (view: LeaveRequestDetailView) => ({
    "data-leave-request-id": view.requestId || undefined,
    "data-decided": stampOf(view.requestId),
  });
  const marked = (view: LeaveRequestDetailView) => Boolean(highlightId) && view.requestId === highlightId && HIGHLIGHT_CLASS;

  return (
    <>
      <div className="overflow-x-auto max-md:hidden">
        <WtTable>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {sortHead("employee", COPY.columns.person)}
              <TableHead>{COPY.columns.request}</TableHead>
              {sortHead("from", COPY.columns.dates)}
              <TableHead className="text-right">{COPY.columns.days}</TableHead>
              <TableHead className="max-xl:hidden">{COPY.columns.note}</TableHead>
              <TableHead>{COPY.columns.status}</TableHead>
              <TableHead className="text-right">{COPY.columns.decision}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {views.map((view, index) => (
              <TableRow key={`${view.requestId || "req"}-${index}`} {...rowProps(view)} className={cn("wt-request-row", marked(view))}>
                <TableCell className="whitespace-normal"><PersonButton view={view} onOpen={onOpen} /></TableCell>
                <TableCell className="text-wt-text">{view.requestTypeLabel}</TableCell>
                <TableCell className="tabular-nums">{view.duration}</TableCell>
                <TableCell className="text-right font-medium text-wt-text tabular-nums">{view.days}</TableCell>
                <TableCell className="max-w-64 whitespace-normal max-xl:hidden"><Note view={view} /></TableCell>
                <TableCell><Status view={view} /></TableCell>
                <TableCell className="max-w-72 text-right">{actions(view)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </WtTable>
      </div>
      <ul className="wt-record-list md:hidden">
        {views.map((view, index) => (
          <li key={`${view.requestId || "req"}-${index}`} {...rowProps(view)} className={cn("wt-record-card wt-request-row space-y-2", marked(view))}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <PersonButton view={view} onOpen={onOpen} />
                <p className="text-sm text-wt-text">{view.requestTypeLabel} · {daysText(view.days)}</p>
                <p className="text-xs text-wt-text-muted tabular-nums">{view.duration}</p>
              </div>
              <Status view={view} />
            </div>
            {view.employeeComments || view.managerReason ? <div className="text-sm text-wt-text-muted"><Note view={view} /></div> : null}
            {actions(view)}
          </li>
        ))}
      </ul>
    </>
  );
}
