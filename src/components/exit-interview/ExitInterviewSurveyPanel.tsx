"use client";

import { useQueryClient } from "@tanstack/react-query";

import { useDashboardAction } from "@/components/dashboard/shared/useDashboardAction";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { ExitFacts } from "@/components/exit-interview/ExitFacts";
import { ExitSurveyForm } from "@/components/exit-interview/ExitSurveyForm";
import { Button } from "@/components/ui/button";
import { EXIT_SURVEY_COPY as COPY } from "@/constants/exitSurvey";
import { useExitInterviewFormDefinition } from "@/hooks/exit-interview/useExitInterviewFormDefinition";
import { useExitInterviewProfile } from "@/hooks/exit-interview/useExitInterviewProfile";
import { exitInterviewService } from "@/services/exitInterview.service";
import { buildExitInterviewSubmitBody } from "@/utils/exitInterview";

/** The signed-in person's exit survey, for people serving notice. */
export function ExitInterviewSurveyPanel() {
  const queryClient = useQueryClient();
  const { actionLoading, runAction } = useDashboardAction();
  const profileQ = useExitInterviewProfile();
  const formQ = useExitInterviewFormDefinition({ enabled: true });
  const flags = profileQ.data?.flags;
  const retry = (refetch: () => unknown) => <Button variant="outline" onClick={() => void refetch()}>{COPY.retry}</Button>;

  if (profileQ.isLoading) return <FormFieldsSkeleton rows={6} />;
  if (profileQ.isError) return <EmptyState title={COPY.profileFailed} description={COPY.failedHint} action={retry(profileQ.refetch)} />;
  if (flags?.exit_interview_submitted) return <EmptyState title={COPY.thanks} description={COPY.thanksHint} />;
  if (!flags?.exit_interview_applicable || !flags.can_fill_exit_interview) return <EmptyState title={COPY.notYet} />;
  if (formQ.isLoading) return <FormFieldsSkeleton rows={6} />;
  const form = formQ.data;
  if (formQ.isError || !form?.fields.length) return <EmptyState title={COPY.questionsFailed} description={COPY.failedHint} action={retry(formQ.refetch)} />;

  const manager = String(profileQ.data?.profile?.reporting_manager ?? "").trim();
  const submit = (answers: Record<string, unknown>) =>
    void runAction("Submit exit survey", async () => {
      await exitInterviewService.submit(buildExitInterviewSubmitBody(form, answers));
      await queryClient.invalidateQueries({ queryKey: ["profile", "exit-interview"] });
      await queryClient.invalidateQueries({ queryKey: ["profile", "self"] });
    });

  return (
    <div className="wt-content-panel">
      <div className="border-b border-wt-border px-4 py-4 sm:px-6">
        <ExitFacts form={form} autofill={profileQ.data?.autofill ?? {}} resignation={flags.exit_interview_resignation_date} lastDay={flags.exit_interview_last_working_day} daysLeft={flags.exit_interview_days_until_last_working_day} />
      </div>
      <div className="px-4 pb-5 sm:px-6">
        <ExitSurveyForm form={form} prefilled={manager ? { reporting_managers: manager } : undefined} submitting={actionLoading} onSubmit={submit} />
      </div>
    </div>
  );
}
