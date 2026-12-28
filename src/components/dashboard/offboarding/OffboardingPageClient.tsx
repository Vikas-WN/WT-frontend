"use client";

import { AccessRestricted } from "@/components/auth/AccessRestricted";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { OnboardingGate } from "@/components/dashboard/shared/OnboardingGate";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { OffboardingView } from "@/components/dashboard/offboarding/OffboardingView";

export function OffboardingPageClient() {
  const { requiresSelfOnboarding, hasHrAccess } = useDashboardAccess();

  if (!requiresSelfOnboarding && !hasHrAccess) return <AccessRestricted message="Offboarding is open to HR and admins only." />;

  return (
    <DashboardPageShell>
      <OnboardingGate requiresSelfOnboarding={requiresSelfOnboarding}>
        {hasHrAccess ? <OffboardingView /> : null}
      </OnboardingGate>
    </DashboardPageShell>
  );
}
