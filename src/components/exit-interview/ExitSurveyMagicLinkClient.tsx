"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { ApiError } from "@/api/error";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { ExitFacts } from "@/components/exit-interview/ExitFacts";
import { ExitSurveyForm } from "@/components/exit-interview/ExitSurveyForm";
import { PublicSurveyMessage, PublicSurveyShell } from "@/components/exit-interview/PublicSurveyShell";
import { Button, buttonVariants } from "@/components/ui/button";
import { EXIT_SURVEY_BLOCKERS, EXIT_SURVEY_COPY as COPY, exitSurveyBlocker } from "@/constants/exitSurvey";
import { exitInterviewService } from "@/services/exitInterview.service";
import type { ExitSurveyMagicLinkContext } from "@/types/exit-interview";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { applyResolvedTheme } from "@/utils/dashboard/theme";
import { buildExitInterviewSubmitBody } from "@/utils/exitInterview";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

type Phase = "loading" | "ready" | "submitting" | "submitted";
type Blocker = NonNullable<ReturnType<typeof exitSurveyBlocker>>;
const statusOf = (error: unknown) => (error instanceof ApiError ? error.status : undefined);

function Survey({ context, submitting, error, onSubmit }: { context: ExitSurveyMagicLinkContext; submitting: boolean; error: string | null; onSubmit: (answers: Record<string, unknown>) => void }) {
  return (
    <div className="wt-content-panel">
      <div className="space-y-4 border-b border-wt-border px-4 py-5 sm:px-6">
        <div>
          <p className="text-sm text-wt-text-muted">{COPY.title}</p>
          <h1 className="text-2xl font-semibold text-wt-text">{COPY.welcome(context.employee_name ?? "")}</h1>
          {context.email ? <p className="text-sm text-wt-text-muted">{context.email}</p> : null}
        </div>
        <ExitFacts form={context.form} autofill={context.prefill} resignation={context.resignation_date} lastDay={context.last_working_day} />
        {context.expires_at ? <p className="text-xs text-wt-text-muted">This link is valid until {formatApiDateDisplay(context.expires_at)}.</p> : null}
      </div>
      {context.form.fields.length ? (
        <div className="px-4 pb-5 sm:px-6"><ExitSurveyForm form={context.form} submitting={submitting} error={error} managersAsText onSubmit={onSubmit} /></div>
      ) : null}
    </div>
  );
}

/** The exit survey behind an emailed link, for people who can no longer sign in. */
export function ExitSurveyMagicLinkClient({ token }: { token: string }) {
  // Where the person is in the survey, what the link opened, and what went wrong. This page is outside the
  // signed-in app, so it has no query client.
  const [phase, setPhase] = useState<Phase>("loading");
  const [context, setContext] = useState<ExitSurveyMagicLinkContext | null>(null);
  const [blocker, setBlocker] = useState<Blocker | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const requested = useRef(false);

  // The public pages are always dark, like the sign-in page.
  useEffect(() => {
    applyResolvedTheme("dark");
  }, []);

  // Opens the link once, also when React runs effects twice in development.
  useEffect(() => {
    if (requested.current) return;
    requested.current = true;
    exitInterviewService
      .getMagicLinkContext(token)
      .then((res) => {
        setContext(res.data);
        setPhase("ready");
      })
      .catch((error: unknown) => setBlocker(exitSurveyBlocker(statusOf(error)) ?? EXIT_SURVEY_BLOCKERS.unknown));
  }, [token]);

  const submit = async (answers: Record<string, unknown>) => {
    if (!context || phase !== "ready") return;
    setSubmitError(null);
    setPhase("submitting");
    try {
      await exitInterviewService.submitViaMagicLink(token, buildExitInterviewSubmitBody(context.form, answers));
      setPhase("submitted");
    } catch (error) {
      // A link that stopped working ends the survey; anything else can be tried again.
      const status = statusOf(error);
      const ended = status === 404 ? null : exitSurveyBlocker(status);
      if (ended) setBlocker(ended);
      else setSubmitError(status && status < 500 ? toUserFriendlyApiErrorMessage(error, COPY.submitFailed) : COPY.submitFailed);
      setPhase("ready");
    }
  };

  const content = () => {
    if (blocker) {
      return (
        <PublicSurveyMessage
          isError
          title={blocker.title}
          message={blocker.message}
          action={
            <>
              {blocker.canRetry ? <Button onClick={() => window.location.reload()}>{COPY.retry}</Button> : null}
              <Link href="/login" className={buttonVariants({ variant: "outline" })}>{COPY.login}</Link>
            </>
          }
        />
      );
    }
    if (phase === "submitted") return <PublicSurveyMessage title={COPY.thanks} message={COPY.publicThanksHint} />;
    if (!context) return <div aria-busy className="wt-content-panel p-6"><FormFieldsSkeleton rows={5} /></div>;
    return <Survey context={context} submitting={phase === "submitting"} error={submitError} onSubmit={(answers) => void submit(answers)} />;
  };

  return <PublicSurveyShell>{content()}</PublicSurveyShell>;
}
