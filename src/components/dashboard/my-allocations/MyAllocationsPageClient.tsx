"use client";

import { useState } from "react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { AllocationRowsSkeleton } from "@/components/dashboard/allocation/AllocationRowsSkeleton";
import { MyAllocationLine } from "@/components/dashboard/my-allocations/MyAllocationLine";
import { MyProjectCard } from "@/components/dashboard/my-allocations/MyProjectCard";
import { ContentCard } from "@/components/dashboard/ui/ContentCard";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageTabs, PAGE_TAB_BODY_CLASS } from "@/components/dashboard/ui/PageTabs";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { Button } from "@/components/ui/button";
import { MY_ALLOCATIONS_COPY as COPY } from "@/constants/myAllocations";
import { useAuth } from "@/context/AuthContext";
import { useMyAllocationsDetail } from "@/hooks/allocation/useMyAllocationsDetail";
import { cn } from "@/lib/utils";
import { myAllocationFacts } from "@/utils/myAllocations";
import { shouldHideAllocationOperationalDetails } from "@/utils/roles";

export function MyAllocationsPageClient() {
  const { user } = useAuth();
  const hideOperationalDetails = shouldHideAllocationOperationalDetails(user?.roles ?? []);
  const { data, isLoading, isError, refetch, isFetching } = useMyAllocationsDetail();
  // UI state: the open tab.
  const [tab, setTab] = useState("current");
  const projects = data?.currentProjects ?? [];
  const history = data?.history ?? [];
  const facts = myAllocationFacts(projects, hideOperationalDetails);

  return (
    <DashboardPageShell className="wt-detail-page">
      <ContentCard>
        <div className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-8">
          <p className="text-sm text-wt-text-muted">{COPY.description}</p>
          <RefreshIconButton onClick={() => void refetch()} loading={isFetching} label={COPY.refresh} />
        </div>
        {isLoading ? (
          <AllocationRowsSkeleton rows={3} label={COPY.loading} />
        ) : isError ? (
          <div className="p-6">
            <EmptyState title={COPY.failed} description={COPY.failedHint} action={<Button type="button" variant="outline" onClick={() => void refetch()}>{COPY.retry}</Button>} />
          </div>
        ) : (
          <>
            <PageTabs
              embedded
              aria-label={COPY.tabs}
              value={tab}
              onValueChange={setTab}
              items={[
                { value: "current", label: COPY.current(projects.length) },
                { value: "history", label: COPY.history(history.length) },
              ]}
            />
            <div className={cn(PAGE_TAB_BODY_CLASS, "space-y-4")}>
              {tab === "current" ? (
                projects.length ? (
                  <>
                    <dl className="flex flex-wrap gap-x-12 gap-y-4 pb-2">
                      {facts.map((fact) => (
                        <div key={fact.label} className="flex flex-col-reverse">
                          <dt className="text-sm text-wt-text-muted">{fact.label}</dt>
                          <dd className="font-[family-name:var(--font-brand)] text-3xl font-semibold tabular-nums tracking-tight text-wt-text">{fact.value}</dd>
                        </div>
                      ))}
                    </dl>
                    {projects.map((project) => (
                      <MyProjectCard key={project.projectCode} project={project} hideOperationalDetails={hideOperationalDetails} defaultOpen={projects.length === 1} />
                    ))}
                  </>
                ) : (
                  <EmptyState title={COPY.none} description={COPY.noneHint} />
                )
              ) : history.length ? (
                <ul className="divide-y divide-wt-border">
                  {history.map((row) => (
                    <li key={row.id} className="space-y-2 py-4">
                      <p className="text-sm font-semibold text-wt-text">{row.projectName || row.projectCode}</p>
                      <MyAllocationLine row={row} hideOperationalDetails={hideOperationalDetails} />
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState title={COPY.noHistory} description={COPY.noHistoryHint} />
              )}
            </div>
          </>
        )}
      </ContentCard>
    </DashboardPageShell>
  );
}
