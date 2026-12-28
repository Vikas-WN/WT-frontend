"use client";

import { useId, type ReactNode } from "react";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { ariaSort, TableSortHeader } from "@/components/dashboard/ui/TableSortHeader";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { Button } from "@/components/ui/button";
import { REPORT_COPY as COPY, REPORT_TABLE_ROWS } from "@/constants/reports";
import { useReportTable, type ReportColumn } from "@/hooks/reports/useReportTable";
import type { SortDirection } from "@/utils/listSort";

const EMPTY = <span className="text-wt-text-muted">—</span>;

function cell<T>(column: ReportColumn<T>, row: T): ReactNode {
  return column.render ? column.render(row) : (column.value(row) ?? EMPTY);
}

type ReportTableProps<T> = {
  label: string;
  /** The first column names the record. */
  columns: readonly ReportColumn<T>[];
  rows: readonly T[];
  rowKey: (row: T, index: number) => string;
  sort: { key: string; direction: SortDirection };
  /** Search and filters, on top of the table. */
  toolbar?: ReactNode;
  /** Set while a filter is on: an empty table then offers to clear it. */
  onClearFilters?: () => void;
  empty: { title: string; hint?: string };
};

/** The rows behind a report: sortable, paged, and a list of records on a phone. */
export function ReportTable<T>({ label, columns, rows, rowKey, sort: initialSort, toolbar, onClearFilters, empty }: ReportTableProps<T>) {
  const labelId = useId();
  const { sort, sortBy, pagination } = useReportTable(rows, columns, initialSort);
  const [name, ...fields] = columns;

  const body = rows.length ? (
    <>
      <div className="hidden overflow-x-auto md:block" tabIndex={0} role="group" aria-labelledby={labelId}>
        <WtTable aria-labelledby={labelId}>
          <TableHeader>
            <TableRow>
              {columns.map((column) => {
                const direction = sort.key === column.key ? sort.direction : null;
                return (
                  <TableHead key={column.key} scope="col" aria-sort={ariaSort(direction)} className={column.numeric ? "text-right" : undefined}>
                    <TableSortHeader label={column.label} activeDirection={direction} sortable onSort={() => sortBy(column)} className={column.numeric ? "-mr-1.5" : undefined} />
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagination.pageItems.map((row, index) => (
              <TableRow key={rowKey(row, index)}>
                {columns.map((column) => <TableCell key={column.key} className={column.numeric ? "text-right tabular-nums" : column === name ? "font-medium" : undefined}>{cell(column, row)}</TableCell>)}
              </TableRow>
            ))}
          </TableBody>
        </WtTable>
      </div>
      <ul className="wt-record-list md:hidden" aria-labelledby={labelId}>
        {pagination.pageItems.map((row, index) => (
          <li key={rowKey(row, index)} className="wt-record-card">
            <div className="wt-record-title">{cell(name, row)}</div>
            <dl className="wt-record-fields">
              {fields.map((column) => <div key={column.key} className="min-w-0"><dt>{column.label}</dt><dd>{cell(column, row)}</dd></div>)}
            </dl>
          </li>
        ))}
      </ul>
      {rows.length > REPORT_TABLE_ROWS ? (
        <div className="wt-data-pagination">
          <ListPagination page={pagination.page} totalPages={pagination.totalPages} totalItems={pagination.totalItems} rangeStart={pagination.rangeStart} rangeEnd={pagination.rangeEnd} pageSize={pagination.pageSize} onPageChange={pagination.setPage} onPageSizeChange={pagination.setPageSize} />
        </div>
      ) : null}
    </>
  ) : onClearFilters ? (
    <EmptyState title={COPY.noMatchesTitle} description={COPY.noMatchesHint} action={<Button type="button" variant="outline" onClick={onClearFilters}>{COPY.clearFilters}</Button>} />
  ) : (
    <EmptyState title={empty.title} description={empty.hint} />
  );

  return (
    <section aria-labelledby={labelId} className="wt-list-workspace">
      <h2 id={labelId} className="sr-only">{label}</h2>
      {toolbar}
      {body}
    </section>
  );
}
