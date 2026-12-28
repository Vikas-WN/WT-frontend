"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { ApiError } from "@/api/error";
import { MyProfileView } from "@/components/dashboard/profile/MyProfileView";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { OffboardedBanner } from "@/components/dashboard/shared/OffboardedBanner";
import { OnboardingPendingBanner } from "@/components/dashboard/shared/OnboardingPendingBanner";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { readProfileField } from "@/components/dashboard/ui/profile";
import { ProfileDetailsSkeleton, ProfileHeaderSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SelfOnboardingPanel } from "@/components/employee-onboarding/SelfOnboardingPanel";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useAuth } from "@/context/AuthContext";
import { useMyProfileEditor } from "@/hooks/profile/useMyProfileEditor";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { formatActionErrorMessage, formatActionSuccessMessage } from "@/utils/actionToast";
import { pickProfileField } from "@/utils/employeeDirectory";
import { shouldSkipSelfProfileFetch } from "@/utils/selfProfile";

const NO_PROFILE: Record<string, unknown> = {};

export function ProfilePageLeanClient() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const userRoles = useMemo(() => user?.roles ?? [], [user?.roles]);
  const { requiresSelfOnboarding, isOffboarded, employeeSelfServeProfile, profile, profileLoading, loadMyProfile } = useDashboardAccess();
  // True while a save is on its way, so it can't be sent twice.
  const [actionLoading, setActionLoading] = useState(false);

  // The shared self-profile query handles initial loading and polling. Refetch explicitly only after edits.
  useEffect(() => {
    if (user && shouldSkipSelfProfileFetch(userRoles)) {
      router.replace(DASHBOARD_ROUTES["leave-team"]);
    }
  }, [user, userRoles, router]);

  async function runAction(label: string, action: () => Promise<void>) {
    setActionLoading(true);
    try {
      await action();
      showSuccessToast(formatActionSuccessMessage(label));
    } catch (error) {
      showErrorToast(formatActionErrorMessage(label, error instanceof ApiError || error instanceof Error ? error.message : ""));
    } finally {
      setActionLoading(false);
    }
  }

  // Completing onboarding ends the invite session, so it takes a fresh sign-in.
  const handleOnboardingSuccess = useCallback(async () => {
    await logout();
  }, [logout]);

  const editor = useMyProfileEditor({ profile, runAction, reload: loadMyProfile });

  const content = () => {
    if (isOffboarded) return null;
    if (profileLoading) {
      return (
        <div className="space-y-4" aria-busy>
          <ProfileHeaderSkeleton />
          <ProfileDetailsSkeleton />
        </div>
      );
    }
    if (employeeSelfServeProfile && requiresSelfOnboarding) {
      const personalEmail = String(profile?.personal_email ?? "").trim();
      const resumeLink = String(profile?.resume_share_link ?? profile?.resumeShareLink ?? "").trim();
      return (
        <SelfOnboardingPanel
          key={[String(profile?.emp_id ?? user?.email ?? "onboard"), personalEmail, resumeLink].join("|")}
          workEmail={user?.email ?? ""}
          department={readProfileField(profile, "department")}
          role={readProfileField(profile, "role", "designation")}
          userType={readProfileField(profile, "user_type", "userType")}
          initialPersonalEmail={personalEmail}
          initialResumeShareLink={resumeLink}
          initialDateOfBirth={String(pickProfileField(profile ?? NO_PROFILE, ["date_of_birth", "dob", "dateOfBirth"]) ?? "").trim()}
          actionLoading={actionLoading}
          runAction={(label, action) => {
            void runAction(label, action);
          }}
          onSuccess={handleOnboardingSuccess}
        />
      );
    }
    return (
      <MyProfileView
        profile={profile ?? NO_PROFILE}
        fallbackName={user?.name ?? ""}
        fallbackEmail={user?.email ?? ""}
        onboarded={!requiresSelfOnboarding}
        canEdit={employeeSelfServeProfile}
        editor={editor}
        saving={actionLoading}
      />
    );
  };

  return (
    <DashboardPageShell>
      {isOffboarded ? <OffboardedBanner /> : null}
      {!profileLoading && !isOffboarded && requiresSelfOnboarding ? <OnboardingPendingBanner /> : null}
      {content()}
    </DashboardPageShell>
  );
}
