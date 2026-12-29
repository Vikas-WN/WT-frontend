"use client";

import { CircleHelp } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { LogoutConfirmDialog } from "@/components/auth/LogoutConfirmDialog";
import { AccountMenu } from "@/components/dashboard/AccountMenu";
import { ClientSpaceSwitcher } from "@/components/dashboard/client/ClientSpaceSwitcher";
import { NotificationsMenu } from "@/components/dashboard/shell/NotificationsMenu";
import { AppChromeHeader } from "@/components/dashboard/ui/AppChromeHeader";
import { HEADER_ICON_BUTTON_CLASS } from "@/components/dashboard/ui/sidebarLayout";
import { WtLoaderCentered } from "@/components/dashboard/ui/WtLoader";
import { WebTrakBrand } from "@/components/shared/WebTrakBrand";
import { CLIENT_SHELL_COPY as COPY } from "@/constants/clientShell";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useAuth } from "@/context/AuthContext";
import { useUserPreferences } from "@/context/UserPreferencesContext";
import { applyResolvedTheme } from "@/utils/dashboard/theme";
import { clientMayOpen } from "@/utils/clientAccount";

/** The frame for someone from a client: a bar on top and their space, without the menu of our own people. */
export function ClientChrome({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { resolvedTheme } = useUserPreferences();
  const router = useRouter();
  const allowed = clientMayOpen(usePathname());
  // UI state: the question before signing out, and whether that is under way.
  const [asking, setAsking] = useState(false);
  const [leaving, setLeaving] = useState(false);

  // The theme is a class on the document, outside React.
  useEffect(() => applyResolvedTheme(resolvedTheme), [resolvedTheme]);
  // Old links and typed addresses lead to the space.
  useEffect(() => { if (!allowed) router.replace(DASHBOARD_ROUTES.spaces); }, [allowed, router]);

  const signOut = () => {
    setLeaving(true);
    void logout().finally(() => { setLeaving(false); setAsking(false); });
  };

  return (
    <div className="wt-app-shell flex h-dvh flex-col overflow-hidden bg-wt-page-bg text-wt-text">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-lg focus:bg-wt-brand focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-wt-brand-text focus:shadow-lg">{COPY.skip}</a>
      <LogoutConfirmDialog open={asking} loading={leaving} onCancel={() => { if (!leaving) setAsking(false); }} onConfirm={signOut} />
      <AppChromeHeader>
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <WebTrakBrand className="max-sm:[&_.wt-brand-wordmark]:sr-only" />
          <ClientSpaceSwitcher />
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Link href={DASHBOARD_ROUTES.guide} title={COPY.help} aria-label={COPY.help} className={HEADER_ICON_BUTTON_CLASS}><CircleHelp aria-hidden className="size-[18px]" strokeWidth={1.75} /></Link>
          <NotificationsMenu userEmail={user?.email} hasHrAccess={false} notificationRoles={user?.roles ?? []} canActOnRequests={false} />
          <span aria-hidden className="mx-2 h-6 w-px bg-wt-border max-sm:hidden" />
          <AccountMenu profile={null} user={user} displayName={user?.name || user?.email || COPY.role} roleLabel={COPY.role} canAccessProfile={false} onLogout={() => setAsking(true)} />
        </div>
      </AppChromeHeader>
      <div className="wt-page-scroll min-h-0 flex-1 overflow-y-auto overscroll-y-contain">
        <div className="mx-auto w-full max-w-[1920px] lg:h-full">{allowed ? children : <WtLoaderCentered label={COPY.moving} />}</div>
      </div>
    </div>
  );
}
