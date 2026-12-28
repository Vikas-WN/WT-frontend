"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { ApiError } from "@/api/error";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { DetailList } from "@/components/dashboard/ui/DetailList";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { EXIT_SURVEY_COPY as COPY } from "@/constants/exitSurvey";
import { ProfileDetailsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { useExitInterviewFormDefinition } from "@/hooks/exit-interview/useExitInterviewFormDefinition";
import { useExitInterviewSubmissionDetail } from "@/hooks/exit-interview/useExitInterviewSubmissionDetail";
import { formatApiDateDisplay, formatApiDateTimeDisplay } from "@/utils/apiDate";
import { formatExitTypeLabel, isLwdOnlyOffboarding } from "@/utils/offboardingFormState";
import {
  exitInterviewFieldsWithResponses,
  formFieldForResponseItem,
  formatResponseForDisplay,
} from "@/utils/exitInterview";
import { formatEmployeeStatusLabel } from "@/utils/userStatus";

export function ExitInterviewSubmissionDetailPageClient({ lookupId }: { lookupId: string }) {
  const { hasHrAccess, userRoles } = useDashboardAccess();
  const canView = hasHrAccess || userRoles.includes("ROLE_ADMIN");

  const detailQ = useExitInterviewSubmissionDetail(lookupId, { enabled: canView });
  const formDefQ = useExitInterviewFormDefinition({ enabled: canView && Boolean(detailQ.data) });
  const fields = formDefQ.data?.fields ?? [];

  const responseFields = useMemo(() => {
    const detail = detailQ.data;
    if (!detail) return [];
    if (detail.response_fields?.length) {
      return detail.response_fields.map((item) => ({
        item,
        field: formFieldForResponseItem(item, fields),
      }));
    }
    const visible = exitInterviewFieldsWithResponses(fields, detail.responses ?? {});
    return visible.map((field) => ({
      item: { field: field.key, label: field.label, value: detail.responses[field.key] },
      field,
    }));
  }, [detailQ.data, fields]);

  const detail = detailQ.data;

  const content = () => {
    if (!canView) return <EmptyState title={COPY.noAccess} description={COPY.noAccessHint} />;
    if (detailQ.error instanceof ApiError && detailQ.error.status === 404) return <EmptyState title={COPY.detailMissing} description={COPY.detailMissingHint} />;
    if (detailQ.isError) return <EmptyState title={COPY.detailFailed} description={COPY.failedHint} action={<Button variant="outline" onClick={() => void detailQ.refetch()}>{COPY.retry}</Button>} />;
    if (!detail) return <ProfileDetailsSkeleton rows={6} />;
    const lastDayOnly = isLwdOnlyOffboarding({ exitType: detail.exit_type ?? detail.separation_type });
    return (
      <>
        <PageHero title={detail.employee_name} description={detail.email} action={<WtStatusBadge tone="success">{COPY.completed}</WtStatusBadge>} />
        <div className="wt-content-panel">
          <div className="px-4 py-5 sm:px-6">
            <DetailList
              columns={3}
              items={[
                { label: "Employee ID", value: detail.emp_id },
                { label: "Department", value: detail.department },
                { label: "Status", value: formatEmployeeStatusLabel(detail.employee_status) },
                { label: "Exit type", value: formatExitTypeLabel(detail.exit_type ?? detail.separation_type ?? "") },
                ...(lastDayOnly ? [] : [{ label: COPY.resignation, value: formatApiDateDisplay(detail.resignation_date) }]),
                { label: COPY.lastDay, value: formatApiDateDisplay(detail.last_working_day) },
                { label: "Submitted", value: formatApiDateTimeDisplay(detail.submitted_at) },
              ]}
            />
          </div>
          <section aria-labelledby="exit-answers" className="border-t border-wt-border px-4 py-5 sm:px-6">
            <h2 id="exit-answers" className="mb-4 text-base font-semibold text-wt-text">{COPY.answers}</h2>
            {responseFields.length ? (
              <dl className="divide-y divide-wt-border text-sm">
                {responseFields.map(({ item, field }) => (
                  <div key={item.field} className="grid gap-1 py-3 first:pt-0 last:pb-0 md:grid-cols-[18rem_minmax(0,1fr)] md:gap-6">
                    <dt className="text-wt-text-muted">{item.label}</dt>
                    <dd className="whitespace-pre-wrap break-words text-wt-text">
                      {formatResponseForDisplay(field, item.value)}
                      {!detail.response_fields?.length && field.other_field && detail.responses?.[field.other_field] ? <span className="block text-wt-text-muted">Other: {String(detail.responses[field.other_field])}</span> : null}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-wt-text-muted">{COPY.noAnswers}</p>
            )}
          </section>
        </div>
      </>
    );
  };

  return (
    <DashboardPageShell>
      <div className="mx-auto w-full max-w-5xl space-y-4">
        <Link href={DASHBOARD_ROUTES.offboarding} aria-label={COPY.backLabel} className="inline-flex min-h-6 items-center gap-1.5 text-sm font-medium text-wt-text-muted hover:text-wt-brand">
          <ArrowLeft className="size-4" aria-hidden />
          {COPY.back}
        </Link>
        {content()}
      </div>
    </DashboardPageShell>
  );
}
