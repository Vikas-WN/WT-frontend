"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CompOffClaims } from "@/components/comp-off/CompOffClaims";
import { CompOffEarnForm } from "@/components/comp-off/CompOffEarnForm";
import { CompOffFacts } from "@/components/comp-off/CompOffFacts";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { WtLoadingOverlay } from "@/components/dashboard/ui/WtLoader";
import { COMP_OFF_EARN_COPY as COPY } from "@/constants/compOffEarn";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useCompOffEarn } from "@/hooks/comp-off/useCompOffEarn";

/** The comp-off tab of the leave page. Decisions on claims are made under Team requests; credits are used on the Leave tab. */
export function CompOffPageClient() {
  const router = useRouter();
  const { hasHrAccess, requiresSelfOnboarding } = useDashboardAccess();
  const earn = useCompOffEarn(!requiresSelfOnboarding);
  // UI state: HR is on the way to the Projects page.
  const [leaving, setLeaving] = useState(false);
  const openProjects = () => {
    setLeaving(true);
    router.push(`${DASHBOARD_ROUTES.allocation}?tab=project`);
  };

  return (
    <>
      <div className="wt-surface-card grid lg:grid-cols-[minmax(0,1fr)_21rem]" data-request-form>
        <section aria-labelledby="comp-off-form-title" className="min-w-0 p-4 sm:p-5">
          <h2 id="comp-off-form-title" className="mb-4 text-base font-semibold text-wt-text">{earn.editingId ? COPY.editTitle : COPY.formTitle}</h2>
          <CompOffEarnForm earn={earn} disabled={earn.busy || leaving} onAddProject={hasHrAccess ? openProjects : undefined} />
        </section>
        <aside className="border-t border-wt-border p-4 sm:p-5 lg:border-t-0 lg:border-l"><CompOffFacts workedDate={earn.form.workedDate} credits={earn.credits} /></aside>
      </div>
      <CompOffClaims earn={earn} />
      {earn.busy ? <WtLoadingOverlay label={earn.busyLabel ? `${earn.busyLabel}…` : COPY.busy} /> : null}
      {leaving ? <WtLoadingOverlay label={COPY.openingProjects} /> : null}
    </>
  );
}
