"use client";

import type { ReactNode } from "react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { ManagementListCard, ManagementListContent } from "@/components/dashboard/ui/ManagementListCard";
import { PageTabs, type PageTabItem } from "@/components/dashboard/ui/PageTabs";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { ToolbarFilterSelect, type ToolbarFilterSelectOption } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button } from "@/components/ui/button";
import { SENT_LIST_COPY as COPY } from "@/constants/audience";
import { LIST_FILTER_COPY } from "@/constants/contentCategories";
import type { useListFilters } from "@/hooks/useListFilters";
import type { Paged } from "@/types/paged";

export interface ListQuery {
  data: Paged<unknown> | undefined;
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
  refetch: () => unknown;
}

/**
 * The page behind announcements, events and forms: one list of what was sent to me, a tab for what I sent, and the same
 * search, filters, empty and error states in each.
 */
export function SentListPage({ id, title, description, action, tabs, tab, onTab, filters, searchLabel, categories, moreFilters, moreFiltersActive = false, onClear, query, count, empty, notice, children }: {
  /** Prefix for the ids of the fields. */
  id: string;
  title: string;
  description: string;
  action?: ReactNode;
  tabs: readonly PageTabItem[];
  tab: string;
  onTab: (tab: string) => void;
  filters: ReturnType<typeof useListFilters>;
  searchLabel: string;
  categories: { label: string; options: ToolbarFilterSelectOption[] };
  moreFilters?: ReactNode;
  moreFiltersActive?: boolean;
  onClear: () => void;
  query: ListQuery;
  count: (total: number) => string;
  empty: { title: string; description: string };
  /** One line above the list, such as "that link no longer works". */
  notice?: ReactNode;
  children: ReactNode;
}) {
  const page = query.data;
  const filtered = filters.active || moreFiltersActive;
  const isEmpty = (page?.items.length ?? 0) === 0;
  return (
    <DashboardPageShell>
      <ManagementListCard
        title={title}
        description={description}
        headerAction={action}
        aboveCard={tabs.length > 1 || notice ? <>{tabs.length > 1 ? <PageTabs aria-label={title} value={tab} onValueChange={onTab} items={tabs} /> : null}{notice}</> : null}
        toolbar={
          <ListToolbar
            className="wt-flush border-0 p-0"
            search={<SearchInput id={`${id}-search`} value={filters.search} onChange={filters.setSearch} placeholder={searchLabel} aria-label={searchLabel} />}
            filters={
              <>
                <ToolbarFilterSelect value={filters.category} onChange={filters.setCategory} options={categories.options} aria-label={categories.label} className="sm:w-44" />
                {moreFilters}
              </>
            }
            activeFilters={(filters.category ? 1 : 0) + (moreFiltersActive ? 1 : 0)}
            count={page ? count(page.total_elements) : null}
          />
        }
      >
        {query.isError && !page ? (
          <EmptyState title={COPY.loadFailed} description={COPY.loadFailedHint} action={<Button variant="outline" onClick={() => void query.refetch()}>{COPY.retry}</Button>} />
        ) : page && isEmpty && filtered ? (
          <EmptyState title={LIST_FILTER_COPY.noMatchesTitle} description={LIST_FILTER_COPY.noMatchesDescription} action={<Button variant="outline" onClick={onClear}>{LIST_FILTER_COPY.clear}</Button>} />
        ) : (
          <ManagementListContent isLoading={query.isLoading} isEmpty={isEmpty} emptyTitle={empty.title} emptyDescription={empty.description}>
            {children}
            {page && page.total_pages > 1 ? (
              <ListPagination
                page={page.current_page}
                totalPages={page.total_pages}
                totalItems={page.total_elements}
                pageSize={page.page_size}
                rangeStart={page.current_page * page.page_size + 1}
                rangeEnd={Math.min((page.current_page + 1) * page.page_size, page.total_elements)}
                onPageChange={filters.setPage}
                loading={query.isFetching}
              />
            ) : null}
          </ManagementListContent>
        )}
      </ManagementListCard>
    </DashboardPageShell>
  );
}
