"use client";

import { personColor, personInitials } from "@/utils/person";
import { useState } from "react";
import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { EmployeeStatusBadge } from "@/components/employee-directory/EmployeeStatusBadge";
import { ProfileBanner } from "@/components/employee-directory/ProfileBanner";
import { resolveProfilePhotoSrc } from "@/components/dashboard/ui/profile";
import { EmployeeResumeLink } from "@/components/resumes/EmployeeResumeLink";
import {
  formatProfileDisplayValue,
  pickDesignationForDisplay,
  pickProfileField,
  rowIsBirthdayToday,
} from "@/utils/employeeDirectory";
import { CONTENT_CARD_CLASS } from "@/components/dashboard/ui/uiLayout";
import { cn } from "@/lib/utils";
import { Cake, FileText, Mail, Phone } from "lucide-react";

function ProfileHeaderAvatar({
  profile,
  displayName,
  isBirthday,
}: {
  profile: Record<string, unknown>;
  displayName: string;
  isBirthday?: boolean;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const photoSrc = resolveProfilePhotoSrc(profile);
  const showFallback = !photoSrc || imageFailed;
  const gradientSeed = String(
    profile.emp_id ?? profile.empId ?? profile.email ?? profile.work_email ?? ""
  ).trim();

  return (
    <div className="relative shrink-0">
      <div
        className={cn(
          "flex size-16 items-center justify-center overflow-hidden rounded-full border border-white/25 ring-1 ring-black/10 sm:size-[5.5rem]",
          isBirthday && "wt-birthday-avatar"
        )}
        style={showFallback ? { backgroundColor: personColor(displayName) } : undefined}
      >
        {photoSrc && !imageFailed ? (
          <img
            src={photoSrc}
            alt={`${displayName} profile`}
            className="h-full w-full object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="text-2xl font-semibold text-white drop-shadow-sm">{personInitials(displayName)}</span>
        )}
      </div>
      {isBirthday ? (
        <span className="wt-birthday-badge" title="Birthday today" aria-label="Birthday today">
          <span className="wt-birthday-cake" aria-hidden>
            🎂
          </span>
          <span className="wt-birthday-popper" aria-hidden>
            🎉
          </span>
        </span>
      ) : null}
    </div>
  );
}

export function EmployeeProfileHeaderCard({
  profile,
  displayName,
  designation,
  department,
  empId,
  email,
  phone,
  resumeShareHref,
  avatarAction,
  headerAction,
  editModeLabel,
}: {
  profile: Record<string, unknown>;
  displayName: string;
  designation: string;
  department: string;
  empId: string;
  email: string;
  phone: string;
  resumeShareHref?: string | null;
  avatarAction?: ReactNode;
  headerAction?: ReactNode;
  editModeLabel?: string | null;
}) {
  const roleLine =
    designation ||
    pickDesignationForDisplay(profile) ||
    "—";
  const departmentLine =
    department || formatProfileDisplayValue(pickProfileField(profile, ["department"]));
  const subtitle = [roleLine !== "—" ? roleLine : "", departmentLine !== "—" ? departmentLine : ""]
    .filter(Boolean)
    .join(" · ");

  const status = String(
    pickProfileField(profile, ["user_status", "status", "userStatus"]) ?? ""
  ).trim();
  const isBirthday = rowIsBirthdayToday(profile);

  const metaItems = [
    {
      key: "emp-id",
      label: "Employee ID",
      value: empId || "—",
    },
    {
      key: "email",
      icon: <Mail className="h-3.5 w-3.5" aria-hidden />,
      label: "Work Email",
      value: email ? (
        <a href={`mailto:${email}`} className="text-wt-brand hover:underline">
          {email}
        </a>
      ) : (
        "—"
      ),
    },
    {
      key: "phone",
      icon: <Phone className="h-3.5 w-3.5" aria-hidden />,
      label: "Phone",
      value:
        phone && phone !== "—" ? (
          <a href={`tel:${phone}`} className="hover:underline">
            {phone}
          </a>
        ) : (
          "—"
        ),
    },
    {
      key: "resume",
      icon: <FileText className="h-3.5 w-3.5" aria-hidden />,
      label: "Resume",
      value: <EmployeeResumeLink href={resumeShareHref} />,
    },
  ];

  return (
    <Card className={cn("w-full overflow-hidden p-0 wt-soft-in", CONTENT_CARD_CLASS)}>
      <ProfileBanner />
      <CardContent className="px-4 py-0 sm:px-6">
        <div className="flex items-start gap-3 sm:gap-5">
          <div className="relative -mt-4 shrink-0 rounded-full bg-wt-surface-1 p-1 sm:-mt-10 sm:p-1.5">
            <ProfileHeaderAvatar key={resolveProfilePhotoSrc(profile)} profile={profile} displayName={displayName} isBirthday={isBirthday} />
            {avatarAction}
          </div>
          <div className="min-w-0 flex-1 pt-3 sm:pt-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                {editModeLabel ? (
                  <span className="mb-1.5 inline-flex rounded-md bg-wt-brand px-2 py-0.5 text-xs font-semibold text-wt-brand-text">
                    {editModeLabel}
                  </span>
                ) : null}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <h1 className="text-xl font-bold leading-tight tracking-tight text-wt-text [overflow-wrap:anywhere] sm:text-3xl" title={displayName}>
                    {displayName}
                  </h1>
                  {status ? <EmployeeStatusBadge status={status} /> : null}
                  {isBirthday ? (
                    <span className="inline-flex items-center gap-1 rounded-sm border border-wt-warning-line bg-wt-warning-soft px-2 py-0.5 text-2xs font-semibold text-wt-warning">
                      <Cake className="size-3" aria-hidden />
                      Birthday today
                    </span>
                  ) : null}
                </div>
                {subtitle ? <p className="mt-1 text-sm text-wt-text-muted [overflow-wrap:anywhere] sm:text-base">{subtitle}</p> : null}
              </div>
              {headerAction ? <div className="max-w-full">{headerAction}</div> : null}
            </div>
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-wt-border py-4 text-left sm:grid-cols-2 xl:grid-cols-[1fr_1.6fr_1fr_1fr]">
          {metaItems.map((item) => (
            <div key={item.key} className="min-w-0">
              <dt className="text-sm text-wt-text-muted">{item.label}</dt>
              <dd className={cn("mt-0.5 font-semibold text-wt-text [overflow-wrap:anywhere]", item.key === "emp-id" && "font-mono")}>{item.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
