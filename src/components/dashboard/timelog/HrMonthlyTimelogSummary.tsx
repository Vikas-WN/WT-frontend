"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { LINK_CLASS } from "@/components/dashboard/ui/uiLayout";
import { Button } from "@/components/ui/button";
import { HR_TIME_SUMMARY_COPY as COPY } from "@/constants/projectTimelogs";
import type { HrMonthlyTimelogRow } from "@/hooks/timelog/useHrMonthlyTimelogSummary";
import { useClientPagination } from "@/hooks/useClientPagination";
import { cn } from "@/lib/utils";
import { formatMonthYearLabel, formatSummaryHours, shiftMonth, weekColumnLabel, type MonthRef } from "@/utils/timelog/monthWeeks";

type HrMonthlyTimelogSummaryProps = {
  month: MonthRef;
  onMonthChange: (month: MonthRef) => void;
  weekStarts: string[];
  rows: HrMonthlyTimelogRow[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onRowClick: (row: HrMonthlyTimelogRow, weekStart: string) => void;
};

/** Approved hours per person and week. A name opens their first week with hours; a number opens that week. */
export function HrMonthlyTimelogSummary({ month, onMonthChange, weekStarts, rows, loading, error, onRefresh, onRowClick }: HrMonthlyTimelogSummaryProps) {
  // Each month lists different people, so it starts at the first page.
  const pagination = useClientPagination(rows, { resetKeys: [month.year, month.month] });
  const hoursOf = (row: HrMonthlyTimelogRow, weekStart: string) => Number(row.hoursByWeek[weekStart] ?? 0);
  const firstWeekOf = (row: HrMonthlyTimelogRow) => weekStarts.find((weekStart) => hoursOf(row, weekStart) > 0) ?? weekStarts[0];
  const now = new Date();
  const isCurrentMonth = month.year === now.getFullYear() && month.month === now.getMonth();

  return (
    <section className="wt-list-workspace" aria-label={COPY.title}>
      <div className="wt-list-heading">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" type="button" disabled={loading} aria-label={COPY.previousMonth} onClick={() => onMonthChange(shiftMonth(month, -1))}><ChevronLeft className="size-4" aria-hidden /></Button>
          <h2 aria-live="polite" className="min-w-[8.5rem] text-center text-base font-semibold text-wt-text tabular-nums">{formatMonthYearLabel(month)}</h2>
          <Button variant="ghost" size="icon-sm" type="button" disabled={loading || isCurrentMonth} aria-label={COPY.nextMonth} onClick={() => onMonthChange(shiftMonth(month, 1))}><ChevronRight className="size-4" aria-hidden /></Button>
        </div>
        <RefreshIconButton onClick={onRefresh} loading={loading} />
      </div>
      {error ? (
        <EmptyState title={COPY.failed} action={<Button variant="outline" onClick={onRefresh}>{COPY.retry}</Button>} />
      ) : loading ? (
        <div role="status" aria-label={COPY.loading}><TableRowsSkeleton rows={8} columns={6} /></div>
      ) : !rows.length ? (
        <EmptyState title={COPY.empty} description={COPY.emptyHint} />
      ) : (
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={COPY.title}>
          <WtTable>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="sticky left-0 z-[1] bg-wt-surface-2">{COPY.person}</TableHead>
                {weekStarts.map((weekStart, index) => <TableHead key={weekStart} className="text-right">{weekColumnLabel(index)}</TableHead>)}
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagination.pageItems.map((row) => (
                <TableRow key={row.email}>
                  <TableCell className="sticky left-0 z-[1] bg-wt-surface-1">
                    <button type="button" className={cn(LINK_CLASS, "min-h-6 cursor-pointer text-left")} onClick={() => onRowClick(row, firstWeekOf(row))}>{row.label}</button>
                  </TableCell>
                  {weekStarts.map((weekStart, index) => {
                    const hours = formatSummaryHours(row.hoursByWeek[weekStart]);
                    return (
                      <TableCell key={weekStart} className="text-right tabular-nums">
                        {hoursOf(row, weekStart) > 0 ? (
                          <button type="button" aria-label={COPY.openWeek(row.label, weekColumnLabel(index), hours)} className={cn(LINK_CLASS, "min-h-6 min-w-6 cursor-pointer text-right")} onClick={() => onRowClick(row, weekStart)}>{hours}</button>
                        ) : hours}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </WtTable>
        </div>
      )}
      {!loading && pagination.showPagination ? (
        <ListPagination page={pagination.page} totalPages={pagination.totalPages} totalItems={pagination.totalItems} rangeStart={pagination.rangeStart} rangeEnd={pagination.rangeEnd} pageSize={pagination.pageSize} pageSizeOptions={pagination.pageSizeOptions} onPageChange={pagination.setPage} onPageSizeChange={pagination.setPageSize} />
      ) : null}
    </section>
  );
}
