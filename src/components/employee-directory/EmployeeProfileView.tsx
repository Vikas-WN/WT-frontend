"use client";

import { useState, type ReactNode } from "react";

import { PageTabs } from "@/components/dashboard/ui/PageTabs";
import { ProfileAssignedProjectsSection } from "@/components/dashboard/profile/ProfileAssignedProjectsSection";
import { EmployeeLeaveBalancesCard } from "@/components/employee-directory/EmployeeLeaveBalancesCard";
import { RecordOverview } from "@/components/employee-directory/record/RecordOverview";
import { EmployeeTrainingMarksCard } from "@/components/learning-development/EmployeeTrainingMarksCard";
import { RECORD_COPY, RECORD_TABS, type RecordTab } from "@/constants/employeeRecord";

type EmployeeProfileViewProps = {
  profile: Record<string, unknown>;
  empId: string;
  email: string;
  profileUserId: string;
  resumeShareHref?: string | null;
  queriesEnabled: boolean;
  allocationRows: Array<Record<string, unknown>>;
  allocationsLoading: boolean;
  /** The portal role control, for people who may see it. */
  access?: ReactNode;
};

/** HR's view of one person: what they are, then their projects, trainings, leave and access. */
export function EmployeeProfileView({ profile, empId, email, profileUserId, resumeShareHref, queriesEnabled, allocationRows, allocationsLoading, access }: EmployeeProfileViewProps) {
  // Which section is open; nothing the server needs to know.
  const [tab, setTab] = useState<RecordTab>("overview");
  const tabs = [RECORD_TABS.overview, RECORD_TABS.projects, RECORD_TABS.training, RECORD_TABS.leave, ...(access ? [RECORD_TABS.access] : [])];

  return (
    <div className="space-y-4">
      <PageTabs aria-label={RECORD_COPY.tabsLabel} value={tab} onValueChange={(next) => setTab(next as RecordTab)} items={tabs} />
      {tab === "overview" ? <RecordOverview profile={profile} resumeShareHref={resumeShareHref} /> : null}
      {tab === "projects" ? <ProfileAssignedProjectsSection rows={allocationRows} loading={allocationsLoading} /> : null}
      {tab === "training" ? <EmployeeTrainingMarksCard variant="hr" targetUserId={profileUserId} targetEmail={email} enabled={queriesEnabled && Boolean(profileUserId)} /> : null}
      {tab === "leave" ? <EmployeeLeaveBalancesCard empId={empId} enabled={queriesEnabled} /> : null}
      {tab === "access" ? access : null}
    </div>
  );
}
