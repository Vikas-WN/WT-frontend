"use client";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { ExitInterviewSurveyPanel } from "@/components/exit-interview/ExitInterviewSurveyPanel";
import { EXIT_SURVEY_COPY as COPY } from "@/constants/exitSurvey";

export function ExitInterviewSurveyPageClient() {
  const { requiresExitSurvey } = useDashboardAccess();
  return (
    <DashboardPageShell>
      <div className="mx-auto w-full max-w-3xl space-y-4">
        <PageHero title={COPY.title} description={requiresExitSurvey ? COPY.pageHint : undefined} />
        {requiresExitSurvey ? <ExitInterviewSurveyPanel /> : <EmptyState title={COPY.notServing} description={COPY.notServingHint} />}
      </div>
    </DashboardPageShell>
  );
}
