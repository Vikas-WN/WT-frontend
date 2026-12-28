"use client";

import { useState } from "react";

import { BgvCaseForm } from "@/components/dashboard/background-verification/BgvCaseForm";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { OnboardingGate } from "@/components/dashboard/shared/OnboardingGate";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { NativeSelectField } from "@/components/dashboard/ui/forms";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { BGV_CASE_COPY as COPY } from "@/constants/backgroundVerification";
import { useBgvPeople, useBgvRecord } from "@/hooks/background-verification/useBgvCase";

/** Switched off: the route shows a notice instead. Kept so it can be switched on again in one line. */
export function BackgroundVerificationPageClient() {
  const { hasHrAccess, requiresSelfOnboarding } = useDashboardAccess();
  // The employee whose checks are open.
  const [empId, setEmpId] = useState("");
  const people = useBgvPeople(hasHrAccess);
  const record = useBgvRecord(empId, hasHrAccess);
  const person = people.data?.find((item) => item.emp_id === empId);
  const placeholder = people.isLoading ? COPY.loadingPeople : people.data?.length ? COPY.choose : COPY.noPeople;
  const failed = (title: string, retry: () => unknown) => (
    <EmptyState title={title} description={COPY.failedHint} action={<Button variant="outline" onClick={() => void retry()}>{COPY.retry}</Button>} />
  );

  const content = () => {
    if (!person) return <EmptyState title={COPY.start} />;
    if (record.isError) return failed(COPY.recordFailed, record.refetch);
    if (record.data === undefined) return <FormFieldsSkeleton rows={4} />;
    return <BgvCaseForm key={person.emp_id} person={person} record={record.data} onSaved={() => setEmpId("")} />;
  };

  return (
    <DashboardPageShell>
      <OnboardingGate requiresSelfOnboarding={requiresSelfOnboarding}>
        <div className="space-y-4">
        <PageHero title={COPY.title} description={COPY.description} />
        {!hasHrAccess ? (
          <EmptyState title={COPY.noAccess} description={COPY.noAccessHint} />
        ) : people.isError ? (
          failed(COPY.peopleFailed, people.refetch)
        ) : (
          <div className="wt-content-panel space-y-5 p-4 sm:p-6">
            <NativeSelectField className="max-w-md" label={COPY.person} required placeholder={placeholder} value={empId} onChange={setEmpId}>
              {(people.data ?? []).map((item) => (
                <option key={item.emp_id} value={item.emp_id}>{`${item.emp_id} - ${item.name}`}</option>
              ))}
            </NativeSelectField>
            {content()}
          </div>
        )}
        </div>
      </OnboardingGate>
    </DashboardPageShell>
  );
}
