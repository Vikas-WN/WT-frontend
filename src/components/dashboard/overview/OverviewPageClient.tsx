"use client";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { OrganisationOverview } from "@/components/dashboard/overview/OrganisationOverview";
import { OnboardingGate } from "@/components/dashboard/shared/OnboardingGate";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { Button } from "@/components/ui/button";
import { OVERVIEW_COPY as COPY } from "@/constants/overview";
import { useOverviewFigures, useOverviewOrganisation } from "@/hooks/dashboard/useOverview";

/** HR and Admin see the organisation; Finance sees the counts it may read. */
export function OverviewPageClient() {
  const { hasHrAccess, canAccessOverview, userRoles } = useDashboardAccess();
  const isHr = userRoles.includes("ROLE_HR");
  const figures = useOverviewFigures(canAccessOverview);
  const organisation = useOverviewOrganisation(hasHrAccess, isHr);
  const refresh = () => void Promise.all([figures.refetch(), hasHrAccess ? organisation.refetch() : null]);

  const counts = [
    { id: "people", label: COPY.people, hint: COPY.ownScope, value: figures.data?.people },
    { id: "timelogs", label: COPY.timelogs, hint: COPY.ownScope, value: figures.data?.timelogs },
    { id: "unread", label: COPY.notifications, value: figures.data?.unread },
  ]
    // A count this role may not read is left out.
    .filter(({ value }) => figures.isPending || typeof value === "number")
    .map(({ value, ...item }) => ({ ...item, value: value ?? "" }));

  return (
    <DashboardPageShell>
      <PageHero title={COPY.title} description={hasHrAccess ? COPY.description : COPY.financeDescription} action={canAccessOverview ? <RefreshIconButton onClick={refresh} loading={figures.isFetching} label={COPY.refresh} /> : undefined} />
      <OnboardingGate>
        {!canAccessOverview ? (
          <EmptyState title={COPY.deniedTitle} description={COPY.denied} />
        ) : hasHrAccess ? (
          <div className="space-y-4"><OrganisationOverview people={figures.data?.people ?? null} timelogs={figures.data?.timelogs ?? null} organisation={organisation} isHr={isHr} /></div>
        ) : figures.isError ? (
          <EmptyState title={COPY.failed} description={COPY.failedHint} action={<Button type="button" variant="outline" onClick={() => void figures.refetch()}>{COPY.retry}</Button>} />
        ) : (
          <SummaryStrip label={COPY.summary} loading={figures.isPending} items={counts} />
        )}
      </OnboardingGate>
    </DashboardPageShell>
  );
}
