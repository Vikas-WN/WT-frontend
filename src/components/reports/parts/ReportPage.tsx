"use client";

import type { ReactNode } from "react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { OnboardingGate } from "@/components/dashboard/shared/OnboardingGate";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { REPORT_COPY as COPY } from "@/constants/reports";

type ReportPageProps = {
  title: string;
  description: string;
  /** Reloads the report from the server. */
  onRefresh?: () => void;
  refreshing?: boolean;
  actions?: ReactNode;
  /** Why this person can't see the report. The API refuses them too. */
  denied?: string | false;
  children: ReactNode;
};

/** The frame every report shares: what it answers, its actions, and who may read it. */
export function ReportPage({ title, description, onRefresh, refreshing, actions, denied, children }: ReportPageProps) {
  const heading = (
    <PageHero
      title={title}
      description={description}
      action={
        denied ? undefined : (
          <>
            {onRefresh ? <RefreshIconButton onClick={onRefresh} loading={refreshing} label={COPY.refresh} /> : null}
            {actions}
          </>
        )
      }
    />
  );
  return (
    <DashboardPageShell>
      {heading}
      <OnboardingGate>
        {denied ? <EmptyState title={COPY.hrAdminTitle} description={denied} /> : <div className="space-y-4">{children}</div>}
      </OnboardingGate>
    </DashboardPageShell>
  );
}
