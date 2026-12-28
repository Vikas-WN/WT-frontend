"use client";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { OverworkAlertsPanel } from "@/components/dashboard/overwork/OverworkAlertsPanel";
import { OnboardingGate } from "@/components/dashboard/shared/OnboardingGate";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { MyWeeklyTimesheet } from "@/components/dashboard/timelog/MyWeeklyTimesheet";
import { TeamTimeView } from "@/components/dashboard/timelog/TeamTimeView";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { HrReviewNoticeBanner } from "@/components/hr-review/HrReviewNoticeBanner";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import { TEAM_CALENDAR_COPY } from "@/constants/teamTimeCalendar";
import { useAuth } from "@/context/AuthContext";
import { useTeamTimelogAccess } from "@/hooks/timelog/useTeamTimelogAccess";
import { useTimelogRoute } from "@/hooks/timelog/useTimelogRoute";
import { isOffboardedUserStatus } from "@/utils/userStatus";

/** /dashboard/timelog is a person's own time; /dashboard/timelog/projects (and /team for HR) is their team's. */
export function TimelogPageClient() {
  const { user } = useAuth();
  // From the live profile, not the session's status: that one is frozen when the session starts (BUG_ID_313).
  const { requiresSelfOnboarding } = useDashboardAccess();
  const { canViewTeamTimelogs } = useTeamTimelogAccess();
  const route = useTimelogRoute();
  const notice = user?.roles?.includes("ROLE_AM") ? <HrReviewNoticeBanner /> : null;

  if (isOffboardedUserStatus(user?.status)) {
    return (
      <DashboardPageShell>
        <PageHero title={ADD_TIME_COPY.page.title} />
        <EmptyState title={ADD_TIME_COPY.page.offboarded} />
      </DashboardPageShell>
    );
  }
  if (route === "leaving") {
    return <DashboardPageShell><SectionLoading label={TEAM_CALENDAR_COPY.opening} /></DashboardPageShell>;
  }

  return (
    <OnboardingGate requiresSelfOnboarding={requiresSelfOnboarding}>
      <DashboardPageShell>
        {route === "my" ? (
          <>
            {notice}
            {/* The server decides who sees these. A reporting manager without a manager role has no team page, so theirs show here. */}
            {canViewTeamTimelogs ? null : <OverworkAlertsPanel />}
            <MyWeeklyTimesheet />
          </>
        ) : (
          <>
            <PageHero title={TEAM_CALENDAR_COPY.title} description={TEAM_CALENDAR_COPY.description} />
            {notice}
            <OverworkAlertsPanel />
            <TeamTimeView byProject={route === "projects"} />
          </>
        )}
      </DashboardPageShell>
    </OnboardingGate>
  );
}
