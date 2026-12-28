"use client";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { OnboardingGate } from "@/components/dashboard/shared/OnboardingGate";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { WfhExceptionModal } from "@/components/dashboard/wfh/WfhExceptionModal";
import { WfhRequestSection } from "@/components/dashboard/wfh/WfhRequestSection";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { WFH_PAGE_COPY } from "@/constants/wfhRequest";
import { useWfhPage } from "@/hooks/wfh/useWfhPage";

/** Work from home: apply for a day, track and withdraw your requests, or ask HR for a custom exception. */
export function WfhPageClient() {
  const { requiresSelfOnboarding } = useDashboardAccess();
  const page = useWfhPage();

  return (
    <OnboardingGate requiresSelfOnboarding={requiresSelfOnboarding}>
      <DashboardPageShell>
        <PageHero title={WFH_PAGE_COPY.title} description={WFH_PAGE_COPY.description} />
        <WfhRequestSection
          showHrReviewNotice={page.submitsToHrForReview}
          actions={page.actions}
          form={{
            form: page.form,
            onFormChange: page.setForm,
            managerEmails: page.managerEmails,
            onManagerEmailsChange: page.setManagerEmails,
            editing: page.editing,
            busy: page.busy,
            projectsLoading: page.allocationsLoading,
            requiresClientApproval: page.requiresClientApproval,
            routesToHr: page.routesToHr,
          }}
          history={page.history}
          listFirst={page.listFirst}
          onOpenException={() => page.setExceptionOpen(true)}
        />
        <WfhExceptionModal open={page.exceptionOpen} onClose={() => page.setExceptionOpen(false)} onSubmit={page.submitException} />
        <ConfirmDialog
          open={Boolean(page.confirmState)}
          title={page.confirmState?.title ?? ""}
          description={page.confirmState?.description}
          confirmLabel={page.confirmState?.confirmLabel ?? "Confirm"}
          tone={page.confirmState?.tone ?? "default"}
          loading={page.busy}
          onCancel={page.closeConfirm}
          onConfirm={page.confirmPending}
        />
      </DashboardPageShell>
    </OnboardingGate>
  );
}
