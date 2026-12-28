"use client";

import { ReadinessList } from "@/components/employee-onboarding/ReadinessList";
import { Button } from "@/components/ui/button";
import { ONBOARDING_COPY as COPY } from "@/constants/onboarding";
import type { OnboardForm } from "@/hooks/onboarding/useOnboardForm";
import type { OnboardFormState } from "@/utils/onboardFormState";

const filled = (value: unknown) => String(value ?? "").trim().length > 0 && String(value) !== "0";

/** Required fields per section; the same ones the form checks when it is sent. */
export function onboardReadiness(form: OnboardFormState) {
  const group = (label: string, values: unknown[]) => ({ label, done: values.filter(filled).length, total: values.length });
  return [
    group(COPY.identity, [form.emp_id, form.email, form.name]),
    group(COPY.role, [form.user_type, form.portal_role, form.department, ...(form.user_type === "CONSULTANT" ? [] : [form.band_id]), form.role]),
    group(COPY.work, [form.work_mode, form.work_location_type, form.category, form.reporting_manager_id]),
    group(COPY.start, form.user_type === "INTERN" ? [form.doi, form.internship_duration] : [form.doj]),
  ];
}

function whatHappensNext(portalRole: string) {
  if (!portalRole) return COPY.nextUnknown;
  return portalRole === "ROLE_EMPLOYEE" ? COPY.nextEmployee : COPY.nextStaff;
}

/** Beside the form: what is still missing, what happens after sending, and the one action. */
export function OnboardReadinessAside({ onboard: { form, loading, submitting, submit } }: { onboard: OnboardForm }) {
  const groups = onboardReadiness(form);
  const done = groups.reduce((sum, group) => sum + group.done, 0);
  const total = groups.reduce((sum, group) => sum + group.total, 0);

  return (
    <aside className="wt-content-panel space-y-4 p-4 xl:sticky xl:top-4">
      <div>
        <h2 className="text-base font-semibold text-wt-text">{COPY.readiness}</h2>
        <p role="status" className="text-xs tabular-nums text-wt-text-muted">{done} of {total} required fields</p>
      </div>
      <ReadinessList items={groups.map((group) => ({ label: group.label, done: group.done === group.total, detail: `${group.done}/${group.total}` }))} />
      <Button type="button" className="w-full" disabled={loading || submitting} onClick={submit}>{submitting ? COPY.submitting : COPY.submit}</Button>
      <div className="border-t border-wt-border pt-3 text-xs text-wt-text-muted">
        <p className="font-medium text-wt-text">{COPY.next}</p>
        <p className="mt-0.5">{whatHappensNext(form.portal_role)}</p>
      </div>
    </aside>
  );
}
