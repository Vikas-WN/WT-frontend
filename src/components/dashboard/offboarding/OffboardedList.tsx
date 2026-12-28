"use client";

import { OffboardedTable } from "@/components/dashboard/offboarding/OffboardedTable";
import { ApiDateField } from "@/components/dashboard/ui/forms";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button } from "@/components/ui/button";
import { OFFBOARDED_COLUMNS, OFFBOARDING_COPY as COPY } from "@/constants/offboarding";
import type { useOffboardingPanelQueries } from "@/hooks/offboarding/useOffboardingPanelQueries";
import { formatUserTypeLabel } from "@/utils/offboardingFormState";

const ALL = "ALL";
const TYPE_OPTIONS = [{ value: ALL, label: COPY.allTypes }, ...["FULLTIME", "INTERN", "CONSULTANT"].map((value) => ({ value, label: formatUserTypeLabel(value) }))];

type Queries = ReturnType<typeof useOffboardingPanelQueries>;

function ListBody({ queries, filtered }: { queries: Queries; filtered: boolean }) {
  const { offboardedRows: rows, listLoading, listFailed, loadingList, refetchList, resetListFilters } = queries;
  if (listLoading) return <TableRowsSkeleton rows={8} columns={OFFBOARDED_COLUMNS.length} />;
  if (listFailed) return <EmptyState title={COPY.loadFailed} description={COPY.loadFailedHint} action={<Button variant="outline" onClick={() => void refetchList()}>{COPY.retry}</Button>} />;
  if (rows.length) {
    const view = [queries.search, queries.filterType, queries.filterFromDate, queries.filterToDate, queries.listPage, queries.listPageSize].join("|");
    return <OffboardedTable key={view} rows={rows} loading={loadingList} />;
  }
  if (filtered) return <EmptyState title={COPY.noMatch} action={<Button variant="outline" onClick={resetListFilters}>{COPY.clear}</Button>} />;
  return <EmptyState title={COPY.empty} />;
}

export function OffboardedList({ queries }: { queries: Queries }) {
  const { listTotal: total, listPage: page, listPageSize: size, filterType, filterFromDate, filterToDate, search } = queries;
  const activeFilters = [filterType, filterFromDate, filterToDate].filter(Boolean).length;
  const filtered = activeFilters > 0 || Boolean(search.trim());

  return (
    <section aria-label={COPY.listTitle} className="wt-list-workspace">
      <ListToolbar
        search={<SearchInput id="offboard-list-search" value={search} onChange={queries.setSearch} placeholder={COPY.search} aria-label={COPY.searchLabel} />}
        activeFilters={activeFilters}
        filters={
          <>
            <ToolbarFilterSelect value={filterType || ALL} onChange={(value) => queries.setFilterType(value === ALL ? "" : value)} options={TYPE_OPTIONS} placeholder={COPY.allTypes} aria-label={COPY.type} className="w-full sm:w-44" />
            <ApiDateField label={COPY.from} value={filterFromDate} onChange={queries.setFilterFromDate} className="w-40" />
            <ApiDateField label={COPY.to} value={filterToDate} onChange={queries.setFilterToDate} className="w-40" />
          </>
        }
        count={queries.listLoading ? undefined : `${total} ${total === 1 ? "person" : "people"}`}
        actions={filtered ? <Button size="sm" variant="ghost" onClick={queries.resetListFilters}>{COPY.clear}</Button> : undefined}
      />
      <ListBody queries={queries} filtered={filtered} />
      {total > 0 && !queries.listFailed ? (
        <ListPagination
          page={page}
          totalPages={Math.max(1, Math.ceil(total / size))}
          totalItems={total}
          rangeStart={page * size + 1}
          rangeEnd={Math.min(total, (page + 1) * size)}
          pageSize={size}
          pageSizeOptions={queries.listPageSizeOptions}
          onPageChange={queries.setListPage}
          onPageSizeChange={queries.setListPageSize}
          loading={queries.loadingList}
        />
      ) : null}
    </section>
  );
}
