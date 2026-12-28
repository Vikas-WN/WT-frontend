"use client";

import dynamic from "next/dynamic";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { CompOffCreditsDialog } from "@/components/dashboard/leave/CompOffCreditsDialog";
import { HrLeaveBalancesPanel } from "@/components/dashboard/leave/HrLeaveBalancesPanel";
import { MyLeaveView } from "@/components/dashboard/leave/MyLeaveView";
import { TeamRequestsView } from "@/components/dashboard/leave/TeamRequestsView";
import { OnboardingGate } from "@/components/dashboard/shared/OnboardingGate";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { PageTabs } from "@/components/dashboard/ui/PageTabs";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { WtLoadingOverlay } from "@/components/dashboard/ui/WtLoader";
import { HrReviewNoticeBanner } from "@/components/hr-review/HrReviewNoticeBanner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LEAVE_PAGE_COPY as COPY, TEAM_LEAVE_COPY } from "@/constants/leavePage";
import { LEAVE_QUERY_ROOT } from "@/constants/leaveQueryKeys";
import { useLeaveAccess } from "@/hooks/leave/useLeaveAccess";
import { useLeaveAction } from "@/hooks/leave/useLeaveAction";
import { useLeaveDeepLink } from "@/hooks/leave/useLeaveDeepLink";
import { useLeaveHighlight } from "@/hooks/leave/useLeaveHighlight";
import { type LeaveTab, useLeaveTabs } from "@/hooks/leave/useLeaveTabs";
import { useMyLeavePage } from "@/hooks/leave/useMyLeavePage";
import { useOtherScopeForLink } from "@/hooks/leave/useOtherScopeForLink";
import { useTeamLeaveRequests } from "@/hooks/leave/useTeamLeaveRequests";
import type { LeaveConfirmState } from "@/types/leaveRequestForm";

const CompOffPageClient = dynamic(() => import("@/components/comp-off/CompOffPageClient").then((m) => ({ default: m.CompOffPageClient })), {
  ssr: false,
  loading: () => <div className="wt-surface-card p-4"><FormFieldsSkeleton rows={5} /></div>,
});

/** /dashboard/leave is a person's own leave and comp-off credit; /dashboard/leave/team is where requests are decided. */
export function LeavePageClient() {
  const { requiresSelfOnboarding } = useDashboardAccess();
  const access = useLeaveAccess();
  const link = useLeaveDeepLink();
  const { tab, setTab, movedToWfh } = useLeaveTabs(link, access);
  const { actionLoading, actionBusyLabel, runAction } = useLeaveAction();
  // UI state: the open confirmation, and the comp-off credits dialog.
  const [confirmState, setConfirmState] = useState<LeaveConfirmState | null>(null);
  const [creditsOpen, setCreditsOpen] = useState(false);

  // Balance, monthly plan, forecast and request preview all hang off the "leave" key, so one call refreshes them all.
  const queryClient = useQueryClient();
  const invalidateBalance = useCallback(() => void queryClient.invalidateQueries({ queryKey: LEAVE_QUERY_ROOT }), [queryClient]);

  const my = useMyLeavePage({
    active: tab === "my" && access.signedIn && !requiresSelfOnboarding && !movedToWfh,
    userEmail: access.userEmail, link, runAction, invalidateBalance, confirm: setConfirmState,
  });
  const team = useTeamLeaveRequests({ tab, link, access, runAction, invalidateBalance });
  const highlightId = useLeaveHighlight(link, useMemo(() => [...team.rows, ...my.rows], [team.rows, my.rows]));
  useOtherScopeForLink(highlightId, team, access, setTab);

  if (movedToWfh) return <DashboardPageShell><SectionLoading label={COPY.opening} /></DashboardPageShell>;

  const tabs: Array<{ value: LeaveTab; label: string }> = (
    link.isTeamRoute
      ? ([access.canViewTeamLeave && "team", access.canViewOrgLeaveRequests && "org", access.hasHrAccess && "balances"] as const)
      : (["my", "comp-off"] as const)
  ).flatMap((value) => (value ? [{ value, label: COPY.tabs[value] }] : []));
  const personal = tab === "my" || tab === "comp-off";

  return (
    <>
      <OnboardingGate requiresSelfOnboarding={requiresSelfOnboarding}>
        <DashboardPageShell>
          <PageHero title={personal ? COPY.title : TEAM_LEAVE_COPY.title} description={personal ? COPY.description : TEAM_LEAVE_COPY.description} />
          <PageTabs aria-label={COPY.views} value={tab} items={tabs} onValueChange={(next) => { if (!actionLoading) setTab(next as LeaveTab); }} />
          {tab === "my" ? (
            <>
              {access.submitsToHrForReview ? <HrReviewNoticeBanner /> : null}
              <MyLeaveView my={my} busy={actionLoading} highlightId={highlightId} onViewCredits={() => setCreditsOpen(true)} />
            </>
          ) : null}
          {tab === "comp-off" ? <CompOffPageClient /> : null}
          {tab === "balances" ? <HrLeaveBalancesPanel /> : null}
          {team.scope ? <TeamRequestsView team={team} access={access} busy={actionLoading} highlightId={highlightId} /> : null}
        </DashboardPageShell>
      </OnboardingGate>
      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ""}
        description={confirmState?.description}
        confirmLabel={confirmState?.confirmLabel ?? "Confirm"}
        tone={confirmState?.tone ?? "default"}
        loading={actionLoading}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => {
          setConfirmState(null);
          void confirmState?.run();
        }}
      />
      <CompOffCreditsDialog open={creditsOpen} onClose={() => setCreditsOpen(false)} />
      {actionLoading ? <WtLoadingOverlay label={`${actionBusyLabel ?? COPY.busy}…`} /> : null}
    </>
  );
}
