"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { PROJECT_TIMELOG_COPY as COPY } from "@/constants/projectTimelogs";
import type { PendingTimelogApproval, ProjectTimelogProject } from "@/hooks/timelog/useProjectTimelogs.types";
import type { useClientPagination } from "@/hooks/useClientPagination";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { resolveTimelogProjectLabel } from "@/utils/timelog/projectLabel";
import { DecisionPair } from "./DecisionPair";

type PendingApprovalsProps = {
  total: number;
  pagination: ReturnType<typeof useClientPagination<PendingTimelogApproval>>;
  projects: ProjectTimelogProject[];
  busy: boolean;
  onApprove: (entryId: number) => void;
  onReject: (entryId: number) => void;
};

/** What waits for this manager's decision, whatever week it was logged in. */
export function PendingApprovals({ total, pagination, projects, busy, onApprove, onReject }: PendingApprovalsProps) {
  const decision = (item: PendingTimelogApproval) => (
    <DecisionPair
      name={COPY.entryName(item.employee_name, item.log_date, item.hours)}
      disabled={busy}
      onApprove={() => onApprove(item.timelog_id)}
      onReject={() => onReject(item.timelog_id)}
    />
  );
  return (
    <section className="wt-list-workspace" aria-label={COPY.pendingTitle(total)}>
      <div className="wt-list-heading"><h2 className="text-base font-semibold text-wt-text">{COPY.pendingTitle(total)}</h2></div>
      <div className="overflow-x-auto max-md:hidden">
        <WtTable>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>{COPY.columns.person}</TableHead>
              <TableHead>{COPY.columns.project}</TableHead>
              <TableHead>{COPY.columns.date}</TableHead>
              <TableHead className="text-right">{COPY.columns.hours}</TableHead>
              <TableHead className="text-right">{COPY.columns.decision}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagination.pageItems.map((item) => (
              <TableRow key={item.timelog_id}>
                <TableCell className="whitespace-normal">
                  <WithFace name={item.employee_name} who={personKey({ email: item.employee_email })}><span className="block font-medium text-wt-text">{item.employee_name}</span>
                  <span className="block text-xs">{item.employee_email}</span></WithFace>
                </TableCell>
                <TableCell className="whitespace-normal">{resolveTimelogProjectLabel(item, projects)}</TableCell>
                <TableCell className="tabular-nums">{formatApiDateDisplay(item.log_date)}</TableCell>
                <TableCell className="text-right font-medium text-wt-text tabular-nums">{item.hours}h</TableCell>
                <TableCell>{decision(item)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </WtTable>
      </div>
      <ul className="wt-record-list md:hidden">
        {pagination.pageItems.map((item) => (
          <li key={item.timelog_id} className="wt-record-card space-y-2">
            <WithFace name={item.employee_name} who={personKey({ email: item.employee_email })}>
              <span className="block font-medium text-wt-text [overflow-wrap:anywhere]">{item.employee_name} · {item.hours}h</span>
              <span className="block text-xs text-wt-text-muted [overflow-wrap:anywhere]">{resolveTimelogProjectLabel(item, projects)} · {formatApiDateDisplay(item.log_date)}</span>
            </WithFace>
            {decision(item)}
          </li>
        ))}
      </ul>
      {pagination.showPagination ? (
        <ListPagination page={pagination.page} totalPages={pagination.totalPages} totalItems={pagination.totalItems} rangeStart={pagination.rangeStart} rangeEnd={pagination.rangeEnd} pageSize={pagination.pageSize} onPageChange={pagination.setPage} onPageSizeChange={pagination.setPageSize} />
      ) : null}
    </section>
  );
}
