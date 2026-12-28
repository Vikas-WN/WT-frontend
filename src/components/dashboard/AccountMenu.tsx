"use client";

import Link from "next/link";
import { ChevronDown, LogOut, Monitor, Moon, Settings2, Sun, UserRound } from "lucide-react";
import { useState } from "react";

import { DropdownSelect } from "@/components/dashboard/ui/DropdownSelect";
import { UserAvatar } from "@/components/dashboard/ui/profile";
import { Popover, PopoverContent, PopoverPortal, PopoverPositioner, PopoverTrigger } from "@/components/ui/popover";
import { DASHBOARD_ROUTES, dashboardHref } from "@/constants/routes";
import { SHELL_COPY } from "@/constants/shell";
import { useUserPreferences } from "@/context/UserPreferencesContext";
import { cn } from "@/lib/utils";
import type { ThemePreference } from "@/types/user-preferences";
import { formatRoleLabel } from "@/utils/roles";
import { formatLocalTimeInZone, formatTimezoneLabel } from "@/utils/userPreferences";

const THEME_OPTIONS: ReadonlyArray<{ value: ThemePreference; label: string; icon: typeof Sun }> = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

const ROW_CLASS =
  "flex min-h-8 w-full cursor-pointer items-center gap-2.5 rounded-md px-2 text-sm text-wt-text hover:bg-wt-surface-3 pointer-coarse:min-h-11 [&_svg]:size-4 [&_svg]:text-wt-text-muted";

interface AccountMenuProps<Role extends string> {
  profile: { name?: string | null } | null | undefined;
  user: { name?: string | null; email?: string | null } | null | undefined;
  displayName: string;
  roleLabel: string;
  canAccessProfile: boolean;
  isOffboarded?: boolean;
  onLogout: () => void | Promise<void>;
  /** The roles this person may act as. Left out for people with one role. */
  roles?: readonly Role[];
  activeRole?: Role | null;
  onRoleChange?: (role: Role) => void;
}

/** Who is signed in: the role they act as, the theme, their profile, settings and signing out. */
export function AccountMenu<Role extends string>({
  profile,
  user,
  displayName,
  roleLabel,
  canAccessProfile,
  isOffboarded = false,
  onLogout,
  roles,
  activeRole,
  onRoleChange,
}: AccountMenuProps<Role>) {
  // UI state: whether the menu is open.
  const [open, setOpen] = useState(false);
  const { preferences, setTheme } = useUserPreferences();
  const close = () => setOpen(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={`Account menu for ${displayName}`}
        className="group flex min-h-9 min-w-9 items-center justify-center gap-2 rounded-lg px-1 text-left transition-colors hover:bg-wt-surface-3 aria-expanded:bg-wt-surface-3 pointer-coarse:min-h-11 pointer-coarse:min-w-11"
      >
        <UserAvatar profile={profile} fallbackName={user?.name ?? user?.email} size="sm" />
        <span className="hidden min-w-0 max-w-32 xl:block">
          <span className="block truncate text-xs font-semibold text-wt-text">{displayName}</span>
          <span className="block truncate text-2xs text-wt-text-muted">{roleLabel}</span>
        </span>
        <ChevronDown className="hidden size-3.5 text-wt-text-muted transition-transform group-aria-expanded:rotate-180 xl:block" aria-hidden />
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverPositioner side="bottom" align="end" sideOffset={6}>
          <PopoverContent className="w-72 overflow-hidden">
            <div className="border-b border-wt-border px-3 py-2.5">
              <p className="truncate text-sm font-semibold text-wt-text">{displayName}</p>
              {user?.email ? <p className="truncate text-xs text-wt-text-muted">{user.email}</p> : null}
              <p className="mt-0.5 truncate text-xs text-wt-text-muted">{formatTimezoneLabel(preferences.timezone)} · {formatLocalTimeInZone(preferences.timezone)}</p>
            </div>
            {roles && roles.length > 1 && activeRole && onRoleChange ? (
              <div className="border-b border-wt-border px-3 py-2.5">
                <p className="mb-1 text-xs font-medium text-wt-text-muted">{SHELL_COPY.actingAs}</p>
                <DropdownSelect
                  value={activeRole}
                  onChange={(role) => { onRoleChange(role as Role); close(); }}
                  options={roles.map((role) => ({ value: role, label: formatRoleLabel(role) }))}
                  aria-label="Switch active role"
                  className="w-full"
                  clearSelectionOnEmptyInput={false}
                />
                <p className="mt-1 text-xs text-wt-text-muted">{SHELL_COPY.actingAsHint}</p>
              </div>
            ) : null}
            <div className="border-b border-wt-border px-3 py-2.5">
              <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-0.5 rounded-lg bg-wt-surface-3 p-0.5">
                {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={preferences.theme === value}
                    onClick={() => setTheme(value)}
                    className={cn(
                      "flex min-h-7 cursor-pointer items-center justify-center gap-1.5 rounded-md border text-xs font-medium pointer-coarse:min-h-10",
                      preferences.theme === value ? "border-wt-border bg-wt-surface-1 text-wt-text" : "border-transparent text-wt-text-muted hover:text-wt-text"
                    )}
                  >
                    <Icon className="size-3.5" aria-hidden />
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-1">
              {canAccessProfile && !isOffboarded ? (
                <Link prefetch={false} href={dashboardHref("profile")} onClick={close} className={ROW_CLASS}><UserRound aria-hidden />View profile</Link>
              ) : null}
              <Link prefetch={false} href={DASHBOARD_ROUTES.settings} onClick={close} className={ROW_CLASS}><Settings2 aria-hidden />Settings</Link>
              <button type="button" onClick={() => { close(); void onLogout(); }} className={cn(ROW_CLASS, "text-wt-danger [&_svg]:text-wt-danger")}><LogOut aria-hidden />Sign out</button>
            </div>
          </PopoverContent>
        </PopoverPositioner>
      </PopoverPortal>
    </Popover>
  );
}
