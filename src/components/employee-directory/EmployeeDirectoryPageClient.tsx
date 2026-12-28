"use client";

import { AccessRestricted } from "@/components/auth/AccessRestricted";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { OnboardingGate } from "@/components/dashboard/shared/OnboardingGate";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { DirectoryTable } from "@/components/employee-directory/DirectoryTable";
import { DirectoryToolbar } from "@/components/employee-directory/DirectoryToolbar";
import { Button } from "@/components/ui/button";
import { DIRECTORY_COLUMNS, DIRECTORY_COPY as COPY, DIRECTORY_STATS } from "@/constants/employeeDirectory";
import { useDirectoryView } from "@/hooks/employee-directory/useDirectoryView";
import { useEmployeeDirectoryAccess } from "@/hooks/employee-directory/useEmployeeDirectoryAccess";
import { useEmployeeDirectoryList } from "@/hooks/employee-directory/useEmployeeDirectoryList";
import type { OnboardListItem } from "@/types/onboard";

const NO_ROWS: OnboardListItem[] = [];

export function EmployeeDirectoryPageClient() {
  const { authStatus, canView, canEdit, canDelete, queriesEnabled } = useEmployeeDirectoryAccess();
  const { data: rows = NO_ROWS, isLoading, isError, refetch } = useEmployeeDirectoryList({ enabled: queriesEnabled });
  const view = useDirectoryView(rows);

  if (authStatus !== "loading" && !canView) {
    return <AccessRestricted message={COPY.restricted} backLabel={COPY.back} />;
  }

  const content = () => {
    if (isLoading) return <TableRowsSkeleton rows={10} columns={DIRECTORY_COLUMNS.length} />;
    if (isError && !rows.length) {
      return <EmptyState title={COPY.loadFailed} description={COPY.loadFailedHint} action={<Button variant="outline" onClick={() => void refetch()}>{COPY.retry}</Button>} />;
    }
    if (!view.shownCount) {
      return view.isNarrowed
        ? <EmptyState title={COPY.noResults} description={COPY.noResultsHint} action={<Button variant="outline" onClick={view.clear}>{COPY.clearFilters}</Button>} />
        : <EmptyState title={COPY.empty} description={COPY.emptyHint} />;
    }
    return <DirectoryTable view={view} canEdit={canEdit} canDelete={canDelete} />;
  };

  return (
    <DashboardPageShell>
      <OnboardingGate>
        <div className="space-y-4">
          <PageHero title={COPY.title} description={COPY.description} />
          <SummaryStrip
            label={COPY.statsLabel}
            loading={isLoading}
            items={DIRECTORY_STATS.map(({ id, label }) => ({ id, label, value: view.counts[id], selected: view.stat === id, onSelect: () => view.toggleStat(id) }))}
          />
          <section className="wt-list-workspace" aria-label={COPY.title}>
            <DirectoryToolbar view={view} loading={isLoading} />
            <div className="wt-list-content">{content()}</div>
          </section>
        </div>
      </OnboardingGate>
    </DashboardPageShell>
  );
}
