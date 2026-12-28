"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { LifecycleNav } from "@/components/dashboard/employee/LifecycleNav";
import { OnboardingGate } from "@/components/dashboard/shared/OnboardingGate";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { HrOnboardForm } from "@/components/employee-onboarding/HrOnboardForm";
import { InvitedEmployeesSection } from "@/components/employee-onboarding/InvitedEmployeesSection";
import { ONBOARDING_COPY as COPY } from "@/constants/onboarding";
import { defaultDashboardPathForRoles } from "@/constants/routes";
import { useAuth } from "@/context/AuthContext";
import { useInvitedEmployees } from "@/hooks/onboarding/useInvitedEmployees";
import { useOnboardForm } from "@/hooks/onboarding/useOnboardForm";

export function EmployeePageClient() {
  const { user } = useAuth();
  const router = useRouter();
  const hasHrAccess = Boolean(user?.roles?.includes("ROLE_HR") || user?.roles?.includes("ROLE_ADMIN"));
  const invited = useInvitedEmployees(hasHrAccess);
  const onboard = useOnboardForm({ enabled: hasHrAccess, onCreated: invited.reload });

  // Onboarding is for HR and Admin; everyone else goes to their own start page.
  useEffect(() => {
    if (user && !hasHrAccess) router.replace(defaultDashboardPathForRoles(user.roles ?? []));
  }, [user, hasHrAccess, router]);

  return (
    <DashboardPageShell>
      <OnboardingGate>
        {hasHrAccess ? (
          <div className="min-w-0 space-y-4">
            <PageHero title={COPY.title} description={COPY.description} />
            <LifecycleNav current="onboard" />
            <HrOnboardForm onboard={onboard} />
            <div className="pt-4"><InvitedEmployeesSection invited={invited} /></div>
          </div>
        ) : null}
      </OnboardingGate>
    </DashboardPageShell>
  );
}
