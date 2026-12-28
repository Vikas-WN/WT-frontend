"use client";

import { useState } from "react";

import { AllocationRowsSkeleton } from "@/components/dashboard/allocation/AllocationRowsSkeleton";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { MyAllocationLine } from "@/components/dashboard/my-allocations/MyAllocationLine";
import { MyProjectItem } from "@/components/dashboard/my-allocations/MyProjectItem";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { Button } from "@/components/ui/button";
import { MY_ALLOCATIONS_COPY as COPY } from "@/constants/myAllocations";
import { useAuth } from "@/context/AuthContext";
import { useMyAllocationsDetail } from "@/hooks/allocation/useMyAllocationsDetail";
import { myAllocationFacts } from "@/utils/myAllocations";
import { hasHrRole, shouldHideAllocationOperationalDetails } from "@/utils/roles";

export function MyAllocationsPageClient() {
  const { user } = useAuth();
  const roles = user?.roles ?? [];
  const hideOperationalDetails = shouldHideAllocationOperationalDetails(roles);
  const { data, isLoading, isError, refetch, isFetching } = useMyAllocationsDetail();
  // UI state: current or past.
  const [tab, setTab] = useState("current");
  const projects = data?.currentProjects ?? [];
  const history = data?.history ?? [];

  const current = projects.length ? (
    <ul className="divide-y divide-wt-border">
      {projects.map((project) => <MyProjectItem key={project.projectCode} project={project} isHr={hasHrRole(roles)} hideOperationalDetails={hideOperationalDetails} defaultOpen={projects.length === 1} />)}
    </ul>
  ) : (
    <EmptyState title={COPY.none} description={COPY.noneHint} />
  );
  const past = history.length ? (
    <ul className="divide-y divide-wt-border">
      {history.map((row) => (
        <li key={row.id} className="space-y-1 px-4 py-3">
          <h3 className="text-sm font-semibold text-wt-text">{row.projectName || row.projectCode}</h3>
          <MyAllocationLine row={row} hideOperationalDetails={hideOperationalDetails} />
        </li>
      ))}
    </ul>
  ) : (
    <EmptyState title={COPY.noHistory} description={COPY.noHistoryHint} />
  );

  return (
    <DashboardPageShell>
      <div className="min-w-0 space-y-4">
        <PageHero title={COPY.title} description={COPY.description} />
        {projects.length ? <SummaryStrip label={COPY.figures} items={myAllocationFacts(projects, hideOperationalDetails).map((fact) => ({ id: fact.label, ...fact }))} /> : null}
        <section aria-label={COPY.title} className="wt-list-workspace">
          {data ? (
            <div className="wt-list-toolbar flex items-center justify-between gap-2">
              <SegmentedTabs label={COPY.tabs} value={tab} onChange={setTab} options={[{ value: "current", label: COPY.current(projects.length) }, { value: "history", label: COPY.history(history.length) }]} />
              <RefreshIconButton onClick={() => void refetch()} loading={isFetching} label={COPY.refresh} />
            </div>
          ) : null}
          {isLoading ? (
            <AllocationRowsSkeleton rows={3} label={COPY.loading} />
          ) : isError ? (
            <EmptyState title={COPY.failed} description={COPY.failedHint} action={<Button type="button" variant="outline" onClick={() => void refetch()}>{COPY.retry}</Button>} />
          ) : tab === "current" ? current : past}
        </section>
      </div>
    </DashboardPageShell>
  );
}
