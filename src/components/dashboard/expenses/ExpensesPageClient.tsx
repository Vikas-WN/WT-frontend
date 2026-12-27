"use client";

import { Download, Plus } from "lucide-react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { ExpenseClaimDialog } from "@/components/dashboard/expenses/ExpenseClaimDialog";
import { ExpenseExportDialog } from "@/components/dashboard/expenses/ExpenseExportDialog";
import { ExpenseFormDialog } from "@/components/dashboard/expenses/ExpenseFormDialog";
import { ExpenseTable } from "@/components/dashboard/expenses/ExpenseTable";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { ManagementListCard, ManagementListContent } from "@/components/dashboard/ui/ManagementListCard";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button } from "@/components/ui/button";
import { EXPENSE_COPY as COPY, EXPENSE_EMPTY, EXPENSE_PAGE_SIZE, EXPENSE_STATUS_OPTIONS } from "@/constants/expenses";
import { useExpensesPage } from "@/hooks/expenses/useExpensesPage";

export function ExpensesPageClient() {
  const view = useExpensesPage();
  const { list } = view;
  const claims = list.data?.items ?? [];

  return (
    <DashboardPageShell>
      <ManagementListCard
        title={COPY.title}
        description={COPY.description}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <RefreshIconButton onClick={() => void list.refetch()} loading={list.isFetching} label={COPY.refresh} />
            {view.scope === "finance" && view.isFinance ? (
              <Button variant="outline" onClick={() => view.setExporting(true)}><Download className="mr-1 size-4" aria-hidden /> {COPY.export}</Button>
            ) : null}
            <Button variant="brand" onClick={view.openForm}><Plus className="mr-1 size-4" aria-hidden /> {COPY.newClaim}</Button>
          </div>
        }
        aboveCard={view.tabs.length > 1 ? <SegmentedTabs label={COPY.tabs} value={view.scope} onChange={view.setScope} options={view.tabs} /> : null}
        search={<SearchInput id="expense-search" value={view.search} onChange={view.setSearch} placeholder={COPY.search} aria-label={COPY.search} />}
        filters={<ToolbarFilterSelect value={view.status} onChange={view.setStatus} options={EXPENSE_STATUS_OPTIONS} aria-label={COPY.status} />}
      >
        {list.isError ? (
          <EmptyState title={COPY.loadFailed} action={<Button variant="outline" onClick={() => void list.refetch()}>{COPY.retry}</Button>} />
        ) : (
          <ManagementListContent
            isLoading={list.isLoading}
            isEmpty={claims.length === 0}
            emptyTitle={EXPENSE_EMPTY[view.scope].title}
            emptyDescription={EXPENSE_EMPTY[view.scope].description}
            skeletonColumns={5}
          >
            <ExpenseTable claims={claims} showPerson={view.scope !== "mine"} onOpen={view.openClaim} />
            {view.totalPages > 1 ? (
              <ListPagination page={view.page} totalPages={view.totalPages} totalItems={list.data?.total ?? 0} pageSize={EXPENSE_PAGE_SIZE} onPageChange={view.setPage} loading={list.isFetching} />
            ) : null}
          </ManagementListContent>
        )}
      </ManagementListCard>
      {view.formOpen && view.meta ? <ExpenseFormDialog meta={view.meta} claim={view.editing} onClose={view.closeForm} /> : null}
      {view.claimId ? <ExpenseClaimDialog claimId={view.claimId} onEdit={view.edit} onClose={view.closeClaim} /> : null}
      {view.exporting ? <ExpenseExportDialog onClose={() => view.setExporting(false)} /> : null}
    </DashboardPageShell>
  );
}
