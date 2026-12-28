"use client";

import { Pencil } from "lucide-react";
import { ImageCropDialog } from "@/components/dashboard/ui/ImageCropDialog";
import { useEffect, useRef, useState } from "react";

import { MyDocumentsSection } from "@/components/dashboard/profile/MyDocumentsSection";
import { MyProfileForm } from "@/components/dashboard/profile/MyProfileForm";
import { ProfileAssignedProjectsSection } from "@/components/dashboard/profile/ProfileAssignedProjectsSection";
import { ProfileEmployeeTrainingsSection } from "@/components/dashboard/profile/ProfileEmployeeTrainingsSection";
import { PageTabs } from "@/components/dashboard/ui/PageTabs";
import { readProfileField } from "@/components/dashboard/ui/profile";
import { EmployeeProfileHeaderCard } from "@/components/employee-directory/EmployeeProfileHeaderCard";
import { RecordOverview } from "@/components/employee-directory/record/RecordOverview";
import { Button } from "@/components/ui/button";
import { RECORD_COPY as COPY, RECORD_TABS, type RecordTab } from "@/constants/employeeRecord";
import type { MyProfileEditor } from "@/hooks/profile/useMyProfileEditor";
import { useMyProfileProjects } from "@/hooks/profile/useMyProfileProjects";
import { pickDesignationForDisplay } from "@/utils/employeeDirectory";

/** The signed-in person's own record. Projects and trainings show once onboarding is done. */
export function MyProfileView({ profile, fallbackName, fallbackEmail, onboarded, canEdit, editor, saving }: {
  profile: Record<string, unknown>;
  fallbackName: string;
  fallbackEmail: string;
  onboarded: boolean;
  canEdit: boolean;
  editor: MyProfileEditor;
  saving: boolean;
}) {
  // Which section is open; nothing the server needs to know.
  const [tab, setTab] = useState<RecordTab>("overview");
  const projects = useMyProfileProjects(onboarded);
  const resume = readProfileField(profile, "resume_share_link", "resumeShareLink") || null;
  const editing = editor.form !== null;
  const tabs = [RECORD_TABS.overview, RECORD_TABS.documents, ...(onboarded ? [RECORD_TABS.projects, RECORD_TABS.training] : [])];

  const section = () => {
    switch (tab) {
      case "documents":
        return <MyDocumentsSection profile={profile} />;
      case "projects":
        return <ProfileAssignedProjectsSection rows={projects.rows} loading={projects.loading} emptyTitle={COPY.noOwnProjects} emptyDescription={COPY.noOwnProjectsHint} />;
      case "training":
        return <ProfileEmployeeTrainingsSection enabled />;
      default:
        return <RecordOverview profile={profile} resumeShareHref={resume} includeDateOfBirth />;
    }
  };

  return (
    <div className="space-y-4">
      <EmployeeProfileHeaderCard
        profile={profile}
        displayName={String(profile.name ?? fallbackName).trim() || "Profile"}
        designation={pickDesignationForDisplay(profile)}
        department={readProfileField(profile, "department")}
        empId={readProfileField(profile, "emp_id", "empId")}
        email={String(profile.email ?? fallbackEmail)}
        phone={readProfileField(profile, "phone_number", "phoneNumber")}
        resumeShareHref={resume}
        editModeLabel={editing ? "Editing" : undefined}
        avatarAction={canEdit && !editing ? <PhotoButton disabled={saving} save={editor.savePhoto} /> : undefined}
        headerAction={canEdit && !editing ? <Button onClick={editor.open} disabled={saving}><Pencil aria-hidden />{COPY.edit}</Button> : undefined}
      />
      {editing ? (
        <MyProfileForm editor={editor} saving={saving} />
      ) : (
        <>
          <PageTabs aria-label={COPY.tabsLabel} value={tab} onValueChange={(next) => setTab(next as RecordTab)} items={tabs} />
          {section()}
        </>
      )}
    </div>
  );
}

function PhotoButton({ disabled, save }: { disabled: boolean; save: (file: File) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [src, setSrc] = useState("");
  useEffect(() => () => { if (src) URL.revokeObjectURL(src); }, [src]);
  return (
    <>
      <button type="button" disabled={disabled} title="Change profile picture" aria-label="Change profile picture"
        onClick={() => input.current?.click()}
        className="absolute bottom-1 right-1 z-10 grid size-8 cursor-pointer place-items-center rounded-full bg-wt-brand text-black ring-2 ring-wt-surface-1 disabled:opacity-50">
        <Pencil size={15} aria-hidden />
      </button>
      <input hidden ref={input} type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (file) setSrc(URL.createObjectURL(file));
      }} />
      {src && <ImageCropDialog imageSrc={src} onCancel={() => setSrc("")} onConfirm={(file) => { setSrc(""); save(file); }} />}
    </>
  );
}
