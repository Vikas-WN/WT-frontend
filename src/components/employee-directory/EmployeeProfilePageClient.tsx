"use client";

import { ArrowLeft, Pencil } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";

import { AccessRestricted } from "@/components/auth/AccessRestricted";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ProfileDetailsSkeleton, ProfileHeaderSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { EmployeeProfileHeaderCard } from "@/components/employee-directory/EmployeeProfileHeaderCard";
import { EmployeeProfileView } from "@/components/employee-directory/EmployeeProfileView";
import { RecordAccess } from "@/components/employee-directory/record/RecordAccess";
import { RecordEditForm } from "@/components/employee-directory/record/RecordEditForm";
import { Button } from "@/components/ui/button";
import { RECORD_COPY as COPY } from "@/constants/employeeRecord";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useAuth } from "@/context/AuthContext";
import { useEmployeeDirectoryAccess } from "@/hooks/employee-directory/useEmployeeDirectoryAccess";
import { useEmployeeProfile } from "@/hooks/employee-directory/useEmployeeProfile";
import { useEmployeeProfileEditor } from "@/hooks/employee-directory/useEmployeeProfileEditor";
import { useEmployeeRecordAllocations } from "@/hooks/employee-directory/useEmployeeRecordAllocations";
import { useEmployeeResumes } from "@/hooks/resumes/useEmployeeResumes";
import { cleanEmployeeName, formatProfileDisplayValue, pickProfileField, rowEmail } from "@/utils/employeeDirectory";
import { buildResumeShareLinkIndex, lookupResumeShareLink } from "@/utils/employeeResume";
import { canFetchEmployeeResumeApi } from "@/utils/roles";

const NO_PROFILE: Record<string, unknown> = {};
const text = (profile: Record<string, unknown>, keys: string[]) => String(pickProfileField(profile, keys) ?? "").trim();

export function EmployeeProfilePageClient() {
  const params = useParams();
  const empId = decodeURIComponent(String(params?.empId ?? "").trim());
  const { user } = useAuth();
  const { authStatus, canView, canEditProfile, canEdit, canEditProfileStatusOnly, canOpenProfileEditor, queriesEnabled, roles } = useEmployeeDirectoryAccess();
  const { data: profile = NO_PROFILE, isLoading, isError, refetch } = useEmployeeProfile(empId, { enabled: queriesEnabled });
  const { data: resumes } = useEmployeeResumes({ enabled: queriesEnabled && canFetchEmployeeResumeApi(roles) });

  const email = text(profile, ["email"]);
  const userId = String(profile.user_id ?? profile.userId ?? "").trim();
  const ownRecord = Boolean(email && user?.email && email.toLowerCase() === user.email.trim().toLowerCase());
  const statusOnly = canEditProfileStatusOnly && !canEditProfile;
  const allocations = useEmployeeRecordAllocations(empId, email, queriesEnabled && !isLoading);
  const editor = useEmployeeProfileEditor({ empId, profile, statusOnly, canEditProfile, enabled: queriesEnabled, refetch });
  const resumeShareHref = useMemo(
    () => lookupResumeShareLink(buildResumeShareLinkIndex(resumes?.rows ?? []), { empId, userId, email: rowEmail(profile) }),
    [resumes, empId, userId, profile]
  );

  if (authStatus !== "loading" && !canView) return <AccessRestricted />;

  const content = () => {
    if (!empId) return <EmptyState title={COPY.invalidId} description={COPY.invalidHint} />;
    if (isLoading) {
      return (
        <div className="space-y-4" aria-busy>
          <ProfileHeaderSkeleton />
          <ProfileDetailsSkeleton rows={10} />
        </div>
      );
    }
    if (isError) return <EmptyState title={COPY.loadFailed} description={COPY.loadFailedHint} action={<Button variant="outline" onClick={() => void refetch()}>{COPY.retry}</Button>} />;

    const editing = editor.form !== null;
    return (
      <>
        <EmployeeProfileHeaderCard
          profile={profile}
          displayName={cleanEmployeeName(profile) || "Employee"}
          designation={editor.currentDesignation}
          department={text(profile, ["department"])}
          empId={formatProfileDisplayValue(pickProfileField(profile, ["emp_id", "empId"]))}
          email={email}
          phone={formatProfileDisplayValue(pickProfileField(profile, ["phone_number", "phoneNumber"]))}
          resumeShareHref={resumeShareHref}
          editModeLabel={editing ? COPY.editing : undefined}
          headerAction={canOpenProfileEditor && !editing ? <Button onClick={editor.open}><Pencil aria-hidden />{statusOnly ? COPY.editStatus : COPY.edit}</Button> : null}
        />
        {editing ? (
          <RecordEditForm editor={editor} statusOnly={statusOnly} ownRecord={ownRecord} canCreateDesignation={canEditProfile} />
        ) : (
          <EmployeeProfileView
            profile={profile}
            empId={empId}
            email={email}
            profileUserId={userId}
            resumeShareHref={resumeShareHref}
            queriesEnabled={queriesEnabled}
            allocationRows={allocations.rows}
            allocationsLoading={allocations.loading}
            access={canEdit && email ? <RecordAccess profile={profile} email={email} ownRecord={ownRecord} /> : null}
          />
        )}
      </>
    );
  };

  return (
    <DashboardPageShell>
      <Link href={DASHBOARD_ROUTES["employee-directory"]} aria-label={COPY.backLabel} className="inline-flex min-h-6 items-center gap-1.5 text-sm font-medium text-wt-text-muted hover:text-wt-brand">
        <ArrowLeft className="size-4" aria-hidden />
        {COPY.back}
      </Link>
      {content()}
    </DashboardPageShell>
  );
}
