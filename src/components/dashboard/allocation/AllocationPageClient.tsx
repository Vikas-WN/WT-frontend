"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { AllocateEmployeeDialog } from "@/components/allocation/AllocateEmployeeDialog";
import { AllocateView } from "@/components/dashboard/allocation/AllocateView";
import { AllocationForecast } from "@/components/dashboard/allocation/AllocationForecast";
import { AllocationListView } from "@/components/dashboard/allocation/AllocationListView";
import { DeallocateConfirm } from "@/components/dashboard/allocation/DeallocateConfirm";
import { EmployeeAllocationsPanel } from "@/components/dashboard/allocation/EmployeeAllocationsPanel";
import { PeopleAllocationsPanel } from "@/components/dashboard/allocation/PeopleAllocationsPanel";
import { ProjectPanel } from "@/components/dashboard/allocation/ProjectPanel";
import { ProjectsView } from "@/components/dashboard/allocation/ProjectsView";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { OnboardingGate } from "@/components/dashboard/shared/OnboardingGate";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { PageTabs } from "@/components/dashboard/ui/PageTabs";
import { Button } from "@/components/ui/button";
import { CLIENT_PEOPLE_COPY, CLIENT_PEOPLE_PATH } from "@/constants/clientPeople";
import { ALLOCATE_COPY, ALLOCATION_COPY as COPY, ALLOCATION_TABS, type AllocationTab } from "@/constants/allocationView";
import { useAllocationWorkspace } from "@/hooks/allocation/useAllocationWorkspace";
import { replaceUrlParam } from "@/utils/urlParam";

function AllocationWorkspace({ canOpenPool, ready }: { canOpenPool: boolean; ready: boolean }) {
  const work = useAllocationWorkspace(true, ready);
  // The open project lives in the address, so a link or the command menu can open it.
  const projectCode = useSearchParams().get("project")?.trim() ?? "";
  const { tab, projectsQ, projects, records, person, busy, form } = work;
  const rows = {
    projects,
    loading: records.loading,
    failed: records.failed,
    busy,
    onRetry: () => void records.refetch(),
    onOpen: person.open,
    onEdit: work.edit,
    onDeallocate: work.askDeallocate,
    onAllocate: work.allocate,
  };

  return (
    <div className="min-w-0 space-y-4">
      <PageHero title={COPY.pageTitle} description={COPY.pageDescription} action={
        <>
          <Button variant="outline" nativeButton={false} render={<Link href={CLIENT_PEOPLE_PATH} />}>{CLIENT_PEOPLE_COPY.allocationLink}</Button>
          <Button type="button" variant="brand" onClick={work.startAllocation}>{ALLOCATE_COPY.action}</Button>
        </>
      } />
      <PageTabs aria-label={COPY.tabsLabel} value={tab} onValueChange={(value) => work.setTab(value as AllocationTab)} items={ALLOCATION_TABS} />
      {tab === "project" ? (
        <ProjectsView rows={projects} typeLabels={work.typeLabels} typeOptions={work.typeOptions} loading={projectsQ.isLoading} refreshing={projectsQ.isFetching} failed={projectsQ.isError && !projectsQ.data} onRefresh={() => void projectsQ.refetch()} onOpen={(code) => replaceUrlParam("project", code)} />
      ) : null}
      {tab === "allocate" ? <AllocateView available={work.available} loading={records.loading} failed={records.failed} canOpenPool={canOpenPool} onRetry={rows.onRetry} onAllocate={work.allocate} /> : null}
      {tab === "people" ? <PeopleAllocationsPanel allocations={records.rows} {...rows} /> : null}
      {tab === "list" ? (
        <>
          <AllocationListView allocations={records.rows} {...rows} />
          <AllocationForecast forecast={work.forecast} projects={projects} onOpen={person.open} />
        </>
      ) : null}

      <ProjectPanel code={projectCode} projects={projects} typeLabels={work.typeLabels} loading={projectsQ.isLoading} onClose={() => replaceUrlParam("project", null)} />
      <EmployeeAllocationsPanel open={person.isOpen} person={person.person} view={person.view} failed={person.failed} busy={busy} onRetry={() => void person.refetch()} onClose={person.close} onDeallocate={work.askDeallocate} />
      <AllocateEmployeeDialog open={form.open} onClose={work.closeForm} onSaved={work.onSaved} initialForm={form.initial} editingAllocationId={form.editingId} projects={work.projectOptions} allocationRoles={work.roles} allocationPercentOptions={work.percentOptions} enabled />
      <DeallocateConfirm item={work.confirming} busy={busy} onCancel={work.cancelDeallocate} onConfirm={work.deallocate} />
    </div>
  );
}

/** Projects and capacity: which projects run, who is on them, and who has time. For HR and Admin. */
export function AllocationPageClient() {
  const { userRoles, requiresSelfOnboarding } = useDashboardAccess();
  const isHr = userRoles.includes("ROLE_HR");
  return (
    <DashboardPageShell>
      <OnboardingGate requiresSelfOnboarding={requiresSelfOnboarding}>
        {isHr || userRoles.includes("ROLE_ADMIN") ? (
          <AllocationWorkspace canOpenPool={isHr} ready={!requiresSelfOnboarding} />
        ) : (
          <div className="space-y-4">
            <PageHero title={COPY.pageTitle} />
            <EmptyState title={COPY.notAllowedTitle} description={COPY.notAllowed} />
          </div>
        )}
      </OnboardingGate>
    </DashboardPageShell>
  );
}
