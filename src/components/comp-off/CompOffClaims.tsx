"use client";

import { CompOffClaimList } from "@/components/comp-off/CompOffClaimList";
import { DateRangeFilter } from "@/components/dashboard/leave/DateRangeFilter";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { COMP_OFF_EARN_COPY as COPY } from "@/constants/compOffEarn";
import type { CompOffEarn } from "@/hooks/comp-off/useCompOffEarn";
import { useClientPagination } from "@/hooks/useClientPagination";

/** The claims a person made in these dates. */
export function CompOffClaims({ earn }: { earn: CompOffEarn }) {
  const { rows, loading, range } = earn;
  const pagination = useClientPagination(rows, { resetKeys: [range.from, range.to] });
  return (
    <section className="wt-list-workspace" aria-labelledby="comp-off-claims-title" aria-busy={loading}>
      <div className="wt-list-heading">
        <h2 id="comp-off-claims-title" className="text-base font-semibold text-wt-text">{COPY.listTitle}</h2>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <DateRangeFilter from={range.from} to={range.to} onChange={(from, to) => earn.setRange({ from, to })} />
          <RefreshIconButton onClick={earn.refresh} disabled={earn.busy} loading={loading} />
        </div>
      </div>
      {loading && !rows.length ? (
        <div role="status" aria-label={COPY.loading}><TableRowsSkeleton rows={3} columns={5} /></div>
      ) : earn.failed && !rows.length ? (
        <EmptyState title={COPY.failed} description={COPY.failedHint} action={<Button type="button" variant="outline" onClick={earn.retry}>{COPY.retry}</Button>} />
      ) : rows.length ? (
        <CompOffClaimList earn={earn} rows={pagination.pageItems} />
      ) : (
        <EmptyState title={COPY.empty} description={COPY.emptyHint} />
      )}
      {rows.length && pagination.showPagination ? (
        <ListPagination page={pagination.page} totalPages={pagination.totalPages} totalItems={pagination.totalItems} rangeStart={pagination.rangeStart} rangeEnd={pagination.rangeEnd} pageSize={pagination.pageSize} pageSizeOptions={pagination.pageSizeOptions} onPageChange={pagination.setPage} onPageSizeChange={pagination.setPageSize} />
      ) : null}
    </section>
  );
}
