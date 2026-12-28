"use client";

import { Cake } from "lucide-react";
import Link from "next/link";

import { UserAvatar } from "@/components/dashboard/ui/profile";
import { DirectoryNamePreviewCard } from "@/components/employee-directory/DirectoryRowPreviewCard";
import { DIRECTORY_COPY } from "@/constants/employeeDirectory";
import { employeeDirectoryProfilePath } from "@/constants/routes";
import { cn } from "@/lib/utils";

/** Photo, name and ID of one person. The name is the link to their record; hovering it shows a contact card. */
export function DirectoryEmployeeNameCell({
  name,
  empId,
  profile,
  isOnline,
  isBirthday = false,
  designation = "",
  band = "",
  department = "",
  email = "",
  phone = "",
  onCopy,
}: {
  name: string;
  empId?: string;
  profile: Record<string, unknown>;
  isOnline?: boolean;
  isBirthday?: boolean;
  designation?: string;
  band?: string;
  department?: string;
  email?: string;
  phone?: string;
  /** When given, the name gets a hover card with details that can be copied. */
  onCopy?: (value: string, message: string) => void;
}) {
  const displayName = name.trim() || "Employee";
  const hasId = Boolean(empId) && empId !== "—";
  const presence = isOnline ? "Online" : "Offline";

  const cell = (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="relative shrink-0">
        <UserAvatar profile={profile} fallbackName={displayName} size="sm" />
        <span role="img" title={presence} aria-label={presence} className={cn("absolute -bottom-px -right-px size-2.5 rounded-full border-2 border-wt-surface-1", isOnline ? "bg-wt-success-solid" : "bg-wt-border-md")} />
      </span>
      <span className="min-w-0 leading-4">
        <span className="flex items-center gap-1.5">
          {hasId && empId ? (
            <Link href={employeeDirectoryProfilePath(empId)} onClick={(event) => event.stopPropagation()} className="truncate font-medium text-wt-text hover:text-wt-brand hover:underline">
              {displayName}
            </Link>
          ) : (
            <span className="truncate font-medium">{displayName}</span>
          )}
          {isBirthday ? <Cake role="img" aria-label={DIRECTORY_COPY.birthday} className="size-3.5 shrink-0 text-wt-warning" /> : null}
        </span>
        <span className="block truncate text-2xs text-wt-text-muted">{hasId ? empId : email}</span>
      </span>
    </span>
  );

  if (!onCopy) return cell;
  return (
    <DirectoryNamePreviewCard name={displayName} designation={designation} band={band} department={department} email={email} phone={phone} profile={profile} onCopy={onCopy}>
      {cell}
    </DirectoryNamePreviewCard>
  );
}
