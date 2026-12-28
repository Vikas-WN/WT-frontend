"use client";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { LINK_CLASS } from "@/components/dashboard/ui/uiLayout";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { RequestStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import { parseApiDate } from "@/utils/apiDate";
import { TASK_CATEGORY_LABELS, type TimelogProjectOption } from "@/utils/timelog/categories";
import { formatDuration } from "@/utils/timelog/entryTimes";
import { resolveTimelogProjectLabel } from "@/utils/timelog/projectLabel";
import { toIsoDateKey } from "@/utils/timelog/weekDates";
import { ManagerRemark } from "../ManagerRemark";
import type { TimelogTableProps } from "./TimelogTable.types";

const COPY = ADD_TIME_COPY.page;
const taskOf = (entry: DayTimelogEntry) =>
  [TASK_CATEGORY_LABELS[entry.task_category] ?? entry.task_category, entry.sub_category].filter(Boolean).join(" / ");
const dayOf = (entry: DayTimelogEntry) =>
  parseApiDate(entry.log_date)?.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) ?? entry.log_date;

type RowProps = { entry: DayTimelogEntry; projectOptions: TimelogProjectOption[]; onOpenDay: (dateKey: string) => void };

function DayLink({ entry, onOpenDay }: Omit<RowProps, "projectOptions">) {
  return (
    <button type="button" className={`${LINK_CLASS} cursor-pointer whitespace-nowrap tabular-nums`} onClick={() => onOpenDay(toIsoDateKey(entry.log_date))}>
      {dayOf(entry)}
    </button>
  );
}

function EntryRow({ entry, projectOptions, onOpenDay }: RowProps) {
  return (
    <TableRow>
      <TableCell className="align-top"><DayLink entry={entry} onOpenDay={onOpenDay} /></TableCell>
      <TableCell className="align-top whitespace-normal">
        <span className="block font-medium text-wt-text">{resolveTimelogProjectLabel(entry, projectOptions)}</span>
        <span className="block text-xs text-wt-text-muted">{taskOf(entry)}</span>
      </TableCell>
      <TableCell className="text-right align-top font-medium tabular-nums text-wt-text">{formatDuration(entry.hours)}</TableCell>
      <TableCell className="max-w-md min-w-60 align-top whitespace-normal [overflow-wrap:anywhere]">
        {entry.description || "—"}
        <ManagerRemark status={entry.status} remark={entry.manager_comment} className="mt-1.5" />
      </TableCell>
      <TableCell className="align-top"><RequestStatusBadge status={entry.status} /></TableCell>
    </TableRow>
  );
}

function EntryRecord({ entry, projectOptions, onOpenDay }: RowProps) {
  return (
    <li className="wt-record-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <DayLink entry={entry} onOpenDay={onOpenDay} />
          <p className="mt-0.5 text-sm font-medium text-wt-text [overflow-wrap:anywhere]">{resolveTimelogProjectLabel(entry, projectOptions)} · {formatDuration(entry.hours)}</p>
          <p className="text-xs text-wt-text-muted">{taskOf(entry)}</p>
        </div>
        <RequestStatusBadge status={entry.status} />
      </div>
      {entry.description ? <p className="mt-1.5 text-sm text-wt-text-muted [overflow-wrap:anywhere]">{entry.description}</p> : null}
      <ManagerRemark status={entry.status} remark={entry.manager_comment} className="mt-1.5" />
    </li>
  );
}

/** Every entry, newest first. The date opens that day on the calendar, where an entry can be fixed. */
export function TimelogTable(props: TimelogTableProps) {
  const { entries, total, page, size, loading, projectOptions = [], onOpenDay } = props;
  if (loading && !entries.length) return <div className="wt-list-workspace"><TableRowsSkeleton rows={8} columns={5} /></div>;
  if (props.failed && !entries.length) {
    return (
      <div className="wt-list-workspace">
        <EmptyState title={COPY.failedTitle} description={COPY.failedDescription} action={<Button variant="outline" onClick={props.onRetry}>{COPY.retry}</Button>} />
      </div>
    );
  }
  if (!entries.length) {
    return (
      <div className="wt-list-workspace">
        <EmptyState title={COPY.noEntriesTitle} description={COPY.noEntriesDescription} action={<Button variant="brand" onClick={props.onOpenCalendar}>{COPY.openCalendar}</Button>} />
      </div>
    );
  }
  return (
    <section className="wt-list-workspace" aria-label={COPY.entries} aria-busy={loading}>
      <div className="overflow-x-auto max-md:hidden">
        <WtTable>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>{COPY.columns.date}</TableHead>
              <TableHead>{COPY.columns.work}</TableHead>
              <TableHead className="text-right">{COPY.columns.hours}</TableHead>
              <TableHead>{COPY.columns.description}</TableHead>
              <TableHead>{COPY.columns.status}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{entries.map((entry) => <EntryRow key={entry.id} entry={entry} projectOptions={projectOptions} onOpenDay={onOpenDay} />)}</TableBody>
        </WtTable>
      </div>
      <ul className="wt-record-list md:hidden">
        {entries.map((entry) => <EntryRecord key={entry.id} entry={entry} projectOptions={projectOptions} onOpenDay={onOpenDay} />)}
      </ul>
      {total > size ? (
        <ListPagination
          className="wt-pagination"
          page={page}
          totalPages={Math.max(1, Math.ceil(total / size))}
          totalItems={total}
          rangeStart={page * size + 1}
          rangeEnd={Math.min((page + 1) * size, total)}
          pageSize={size}
          loading={loading}
          onPageChange={props.onPageChange}
        />
      ) : null}
    </section>
  );
}
