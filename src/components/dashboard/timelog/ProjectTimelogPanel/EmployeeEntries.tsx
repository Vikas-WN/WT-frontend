"use client";

import type { ReactNode } from "react";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { RequestStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { PROJECT_TIMELOG_COPY as COPY } from "@/constants/projectTimelogs";
import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import type { ProjectTimelogProject } from "@/hooks/timelog/useProjectTimelogs.types";
import type { useClientPagination } from "@/hooks/useClientPagination";
import { useTimelogDecider } from "@/hooks/timelog/useTimelogDecider";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { TASK_CATEGORY_LABELS } from "@/utils/timelog/categories";
import { resolveTimelogProjectLabel } from "@/utils/timelog/projectLabel";
import { toIsoDateKey } from "@/utils/timelog/weekDates";
import { ApprovedVersion } from "../ApprovedVersion";
import { DecisionPair } from "./DecisionPair";

type EmployeeEntriesProps = {
  name: string;
  pagination: ReturnType<typeof useClientPagination<DayTimelogEntry>>;
  projects: ProjectTimelogProject[];
  busy: boolean;
  onApprove: (entryId: number) => void;
  onReject: (entryId: number) => void;
};

/** One person's entries of the week, with the decision on each. */
export function EmployeeEntries({ name, pagination, projects, busy, onApprove, onReject }: EmployeeEntriesProps) {
  const canDecide = useTimelogDecider();
  const taskOf = (entry: DayTimelogEntry) => TASK_CATEGORY_LABELS[entry.task_category] ?? entry.task_category;
  const text = (entry: DayTimelogEntry): ReactNode => (
    <>
      <span className="block whitespace-pre-wrap [overflow-wrap:anywhere]">{entry.description?.trim() || "—"}</span>
      <ApprovedVersion entry={entry} canDecide={canDecide(entry)} />
    </>
  );
  const decision = (entry: DayTimelogEntry) =>
    canDecide(entry) && entry.id > 0 ? (
      <DecisionPair name={COPY.entryName(name, entry.log_date, entry.hours)} disabled={busy} onApprove={() => onApprove(entry.id)} onReject={() => onReject(entry.id)} />
    ) : null;

  return (
    <>
      <div className="overflow-x-auto max-md:hidden">
        <WtTable>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>{COPY.columns.date}</TableHead>
              <TableHead>{COPY.columns.work}</TableHead>
              <TableHead>{COPY.columns.description}</TableHead>
              <TableHead className="text-right">{COPY.columns.hours}</TableHead>
              <TableHead>{COPY.columns.status}</TableHead>
              <TableHead className="text-right">{COPY.columns.decision}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagination.pageItems.map((entry) => (
              <TableRow key={`${entry.id}-${toIsoDateKey(entry.log_date)}`}>
                <TableCell className="align-top tabular-nums">{formatApiDateDisplay(entry.log_date)}</TableCell>
                <TableCell className="align-top whitespace-normal">
                  <span className="block font-medium text-wt-text">{resolveTimelogProjectLabel(entry, projects)}</span>
                  <span className="block text-xs">{taskOf(entry)}</span>
                </TableCell>
                <TableCell className="max-w-md min-w-52 align-top whitespace-normal">{text(entry)}</TableCell>
                <TableCell className="text-right align-top font-medium text-wt-text tabular-nums">{entry.hours}h</TableCell>
                <TableCell className="align-top"><RequestStatusBadge status={entry.status} /></TableCell>
                <TableCell className="align-top">{decision(entry)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </WtTable>
      </div>
      <ul className="wt-record-list md:hidden">
        {pagination.pageItems.map((entry) => (
          <li key={`${entry.id}-${toIsoDateKey(entry.log_date)}`} className="wt-record-card space-y-2 text-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium text-wt-text [overflow-wrap:anywhere]">{resolveTimelogProjectLabel(entry, projects)} · {entry.hours}h</p>
                <p className="text-xs text-wt-text-muted">{formatApiDateDisplay(entry.log_date)} · {taskOf(entry)}</p>
              </div>
              <RequestStatusBadge status={entry.status} />
            </div>
            <div className="text-wt-text-muted">{text(entry)}</div>
            {decision(entry)}
          </li>
        ))}
      </ul>
      {pagination.showPagination ? (
        <ListPagination page={pagination.page} totalPages={pagination.totalPages} totalItems={pagination.totalItems} rangeStart={pagination.rangeStart} rangeEnd={pagination.rangeEnd} pageSize={pagination.pageSize} onPageChange={pagination.setPage} onPageSizeChange={pagination.setPageSize} />
      ) : null}
    </>
  );
}
