"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";

import { BugReportPanel } from "@/components/dashboard/bug-reports/BugReportPanel";
import { BugReportTable } from "@/components/dashboard/bug-reports/BugReportTable";
import { ReportBugDialog } from "@/components/dashboard/bug-reports/ReportBugDialog";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { ManagementListCard, ManagementListContent } from "@/components/dashboard/ui/ManagementListCard";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button } from "@/components/ui/button";
import { BUG_REPORT_COPY as COPY, BUG_REPORT_PAGE_SIZE, BUG_SEVERITY_OPTIONS, BUG_STATUS_OPTIONS } from "@/constants/bugReports";
import { useBugReportsPage } from "@/hooks/bug-reports/useBugReportsPage";

const plain = (all: string, options: ReadonlyArray<{ value: string; label: string }>) => [{ value: "", label: all }, ...options.map(({ value, label }) => ({ value, label }))];
const STATUSES = plain(COPY.allStatuses, BUG_STATUS_OPTIONS);
const SEVERITIES = plain(COPY.allSeverities, BUG_SEVERITY_OPTIONS);

function BugReportsView({ linkedId }: { linkedId: number | null }) {
  const view = useBugReportsPage(linkedId);
  const { canTriage, open } = view;
  // Whether the "Report a bug" form is open.
  const [reporting, setReporting] = useState(false);
  const isEmpty = view.items.length === 0;
  const first = view.page * BUG_REPORT_PAGE_SIZE;
  return (
    <DashboardPageShell>
      <ManagementListCard
        title={COPY.pageTitle}
        description={canTriage ? COPY.pageDescriptionTriage : COPY.pageDescriptionMine}
        headerAction={<Button variant="brand" onClick={() => setReporting(true)}><Plus aria-hidden /> {COPY.buttonLabel}</Button>}
        toolbar={
          canTriage ? (
            <ListToolbar
              className="wt-flush border-0 p-0"
              filters={
                <>
                  <ToolbarFilterSelect value={view.status} onChange={view.setStatus} options={STATUSES} aria-label={COPY.columns.status} className="sm:w-40" />
                  <ToolbarFilterSelect value={view.severity} onChange={view.setSeverity} options={SEVERITIES} aria-label={COPY.columns.severity} className="sm:w-40" />
                </>
              }
              activeFilters={(view.status ? 1 : 0) + (view.severity ? 1 : 0)}
              count={view.loaded ? COPY.count(view.total) : null}
            />
          ) : undefined
        }
      >
        {view.isError ? (
          <EmptyState title={COPY.loadFailed} action={<Button variant="outline" onClick={view.refetch}>{COPY.retry}</Button>} />
        ) : view.loaded && isEmpty && view.filtered ? (
          <EmptyState title={COPY.noMatchTitle} description={COPY.noMatchHint} action={<Button variant="outline" onClick={view.clear}>{COPY.clear}</Button>} />
        ) : (
          <ManagementListContent isLoading={view.isLoading} isEmpty={isEmpty} emptyTitle={canTriage ? COPY.emptyTriage : COPY.emptyMine} emptyDescription={canTriage ? COPY.emptyTriageHint : COPY.emptyMineHint} skeletonColumns={5}>
            <BugReportTable items={view.items} showReporter={canTriage} onOpen={view.setOpen} />
            {canTriage && view.pages > 1 ? (
              <ListPagination
                page={view.page}
                totalPages={view.pages}
                totalItems={view.total}
                pageSize={BUG_REPORT_PAGE_SIZE}
                rangeStart={first + 1}
                rangeEnd={Math.min(first + BUG_REPORT_PAGE_SIZE, view.total)}
                onPageChange={view.setPage}
                loading={view.isFetching}
              />
            ) : null}
          </ManagementListContent>
        )}
      </ManagementListCard>
      {open ? <BugReportPanel key={open.id} bug={open} canTriage={canTriage} onClose={() => view.setOpen(null)} /> : null}
      {reporting ? <ReportBugDialog onClose={() => setReporting(false)} /> : null}
    </DashboardPageShell>
  );
}

export function BugReportsPageClient() {
  const linkedId = Number(useSearchParams().get("bugId")) || null;
  // A new link starts a fresh view, so it opens its own report.
  return <BugReportsView key={linkedId ?? "all"} linkedId={linkedId} />;
}
