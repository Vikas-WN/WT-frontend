"use client";

import { TelemetryHost } from "@/components/telemetry/TelemetryHost";
import { KnotPet } from "@/components/mascot/KnotPet";
import { SeasonalHost } from "@/components/seasonal/SeasonalHost";
import { Suspense, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import {
  dashboardNavigation,
  filterVisibleNavigation,
  dashboardPageTitle,
  getDashboardSectionLabel,
} from "@/constants/dashboardNavigation";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { formatPrimaryPortalRoleLabel, formatRoleLabel } from "@/utils/roles";
import { cleanEmployeeName } from "@/utils/employeeDirectory";
import { shouldSkipSelfProfileFetch } from "@/utils/selfProfile";
import { isDashboardNavChildActive } from "@/constants/routes";
import { learningSubNav, LEARNING_BASE } from "@/constants/learningNav";
import { useDashboardNav } from "@/components/dashboard/DashboardNavContext";

import { applyResolvedTheme } from "@/utils/dashboard/theme";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { HeaderSearch } from "@/components/dashboard/HeaderSearch";
import { appBreadcrumb } from "@/constants/sidebarNavigation";
import { useSpacesShown } from "@/hooks/spaces/useSpaces";
import { useSidebarBadges } from "@/hooks/navigation/useSidebarBadges";
import { ReportBugButton } from "@/components/dashboard/bug-reports/ReportBugButton";
import { LogoutConfirmDialog } from "@/components/auth/LogoutConfirmDialog";
import { useUserPreferences } from "@/context/UserPreferencesContext";
import { AppChromeHeader } from "@/components/dashboard/ui/AppChromeHeader";
import { AccountMenu } from "@/components/dashboard/AccountMenu";
import { HeaderNavigation } from "@/components/dashboard/shell/HeaderNavigation";
import { NotificationsMenu } from "@/components/dashboard/shell/NotificationsMenu";
import { QuickCreateMenu } from "@/components/dashboard/shell/QuickCreateMenu";

export function DashboardChrome({ children }: { children: ReactNode }) {
  const { user, allRoles, activePersona, setActivePersona, logout } = useAuth();
  const pathname = usePathname();
  const { activeSection } = useDashboardNav();

  const userRoles = useMemo(() => user?.roles ?? [], [user?.roles]);
  // Notification routing must use the account's TRUE roles, not the active
  // persona. `user.roles` is narrowed to [activePersona] while the persona
  // switcher is in use, so an HR/Admin viewing as "Employee" stopped counting
  // as an approver — and an approval notification (which the backend only ever
  // sends to approvers) was then routed to the personal leave page, where that
  // request does not exist, so nothing was found to open (BUG_ID_333).
  const notificationRoles = allRoles.length ? allRoles : userRoles;
  const hasHrAccess = userRoles.includes("ROLE_HR") || userRoles.includes("ROLE_ADMIN");
  // Leave-request notifications only ever go to approvers, so any of these roles may approve from the dropdown.
  const canActOnRequests = notificationRoles.some((role) => ["ROLE_HR", "ROLE_ADMIN", "ROLE_MANAGER", "ROLE_DM"].includes(role));
  const hasManagerAccess = userRoles.includes("ROLE_MANAGER");
  const hasDmAccess = userRoles.includes("ROLE_DM");
  const hasAccountManagerAccess = userRoles.includes("ROLE_AM");
  const canAccessProfile = Boolean(user) && !shouldSkipSelfProfileFetch(userRoles);
  const { isOffboarded, requiresExitSurvey, requiresSelfOnboarding, profile } =
    useDashboardAccess();

  const navChildActiveOptions = useMemo(
    () => ({ hasHrAccess, hasManagerAccess, hasDmAccess }),
    [hasDmAccess, hasHrAccess, hasManagerAccess]
  );

  const isNavChildActive = useCallback(
    (childId: string) =>
      isDashboardNavChildActive(childId, activeSection, pathname, navChildActiveOptions),
    [activeSection, navChildActiveOptions, pathname]
  );

  const showSpaces = useSpacesShown();
  const visibleNavigation = useMemo(() => {
    return filterVisibleNavigation(dashboardNavigation, userRoles, {
      hasHrAccess,
      hasAccountManagerAccess,
      showExitSurveyNav: requiresExitSurvey,
      requiresSelfOnboarding,
      showSpaces,
    });
  }, [
    userRoles,
    hasHrAccess,
    hasAccountManagerAccess,
    requiresExitSurvey,
    requiresSelfOnboarding,
    showSpaces,
  ]);

  // The drawer belongs to the current page and closes when navigation completes.
  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const mobileNavOpen = drawerPath === pathname;
  if (drawerPath !== null && !mobileNavOpen) setDrawerPath(null);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const { resolvedTheme } = useUserPreferences();

  const requestLogout = useCallback(() => {
    setLogoutConfirmOpen(true);
  }, []);

  const cancelLogout = useCallback(() => {
    if (logoutLoading) return;
    setLogoutConfirmOpen(false);
  }, [logoutLoading]);

  const confirmLogout = useCallback(async () => {
    if (logoutLoading) return;
    setLogoutLoading(true);
    try {
      await logout();
    } finally {
      setLogoutLoading(false);
      setLogoutConfirmOpen(false);
    }
  }, [logout, logoutLoading]);

  useEffect(() => {
    applyResolvedTheme(resolvedTheme);
  }, [resolvedTheme]);

  const isLearningRoute = pathname.startsWith("/dashboard/learning-development");

  const pageTitle = useMemo(() => {
    if (isOffboarded && !isLearningRoute) {
      return "You Are Offboarded";
    }
    if (isLearningRoute) {
      return "Learning & Development";
    }
    if (pathname.includes("/dashboard/leave/team")) {
      return getDashboardSectionLabel("leave-team") ?? "Leave Requests";
    }
    return dashboardPageTitle(activeSection);
  }, [
    activeSection,
    isLearningRoute,
    isOffboarded,
    pathname,
  ]);

  const learningSectionTitle = useMemo(() => {
    // Exact match first: checking "Overview" (whose href is the shared base
    // path) with a plain startsWith before "Trainings" made every Learning
    // route — including the Trainings list page itself — resolve to
    // "Overview", since the base path is a string-prefix of every sub-route.
    const exact = learningSubNav.find((l) => pathname === l.href);
    if (exact) return exact.label;
    // A single training (/trainings/<id>) has no nav item of its own.
    if (pathname.startsWith(`${LEARNING_BASE}/trainings/`)) return "Training";
    if (pathname.startsWith(`${LEARNING_BASE}/`)) return "Overview";
    return "Learning & Development";
  }, [pathname]);

  // The header's breadcrumb uses the sidebar's own names ("Team / People"); anything it doesn't list falls back to the old page title.
  const breadcrumb = useMemo(() => {
    if (isOffboarded && !isLearningRoute) return { section: null, page: pageTitle, title: pageTitle };
    if (isLearningRoute) return { section: "Learning", page: learningSectionTitle, title: learningSectionTitle };
    if (pathname.includes("/dashboard/leave/team")) return appBreadcrumb("leave-team") ?? { section: null, page: pageTitle, title: pageTitle };
    return appBreadcrumb(activeSection) ?? { section: null, page: pageTitle, title: pageTitle };
  }, [activeSection, isLearningRoute, isOffboarded, learningSectionTitle, pageTitle, pathname]);

  const sidebarBadges = useSidebarBadges({
    isApprover: canActOnRequests,
    hasHrAccess,
    enabled: Boolean(user) && !isOffboarded && !requiresSelfOnboarding,
  });

  const sidebarDisplayName = useMemo(() => {
    if (profile && typeof profile === "object") {
      const fromProfile = cleanEmployeeName(profile as Record<string, unknown>).trim();
      if (fromProfile) return fromProfile;
    }
    const name = String(profile?.name ?? user?.name ?? user?.email ?? "").trim();
    return name || "Profile";
  }, [profile, user?.email, user?.name]);

  const openMobileNav = useCallback(() => setDrawerPath(pathname), [pathname]);
  const closeMobileNav = useCallback(() => setDrawerPath(null), []);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) closeMobileNav();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [closeMobileNav, mobileNavOpen]);

  return (
    <div className="wt-app-shell flex h-dvh overflow-hidden text-wt-text">
      {/* First stop for keyboard and screen-reader users: jump past the sidebar and header to the page. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-lg focus:bg-wt-brand focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-wt-brand-text focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Suspense fallback={null}>
        <SeasonalHost />
      </Suspense>
      <Suspense fallback={null}>
        <KnotPet />
        <TelemetryHost />
      </Suspense>
      <AppSidebar
        visibleNavigation={visibleNavigation}
        activeSection={activeSection}
        isLearningRoute={isLearningRoute}
        isNavChildActive={isNavChildActive}
        badges={sidebarBadges}
        mobileNavOpen={mobileNavOpen}
        closeMobileNav={closeMobileNav}
        canAccessProfile={canAccessProfile}
      />

      <LogoutConfirmDialog
        open={logoutConfirmOpen}
        loading={logoutLoading}
        onCancel={cancelLogout}
        onConfirm={() => void confirmLogout()}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-wt-page-bg">
        <AppChromeHeader>
          <HeaderNavigation
            section={breadcrumb.section}
            page={breadcrumb.page}
            home={activeSection === "home" && !isOffboarded}
            mobileOpen={mobileNavOpen}
            onOpen={openMobileNav}
          />
          <HeaderSearch />
          <div className="flex shrink-0 items-center justify-end gap-1 md:flex-1">
            <QuickCreateMenu userRoles={userRoles} enabled={!isOffboarded && !requiresSelfOnboarding} />
            <ReportBugButton />
            <NotificationsMenu
              userEmail={user?.email}
              hasHrAccess={hasHrAccess}
              notificationRoles={notificationRoles}
              canActOnRequests={canActOnRequests}
            />
            <span aria-hidden className="mx-2 h-6 w-px bg-wt-border max-sm:hidden" />
            <AccountMenu
              profile={profile}
              user={user}
              displayName={sidebarDisplayName}
              roleLabel={activePersona ? formatRoleLabel(activePersona) : formatPrimaryPortalRoleLabel(userRoles)}
              canAccessProfile={canAccessProfile}
              isOffboarded={isOffboarded}
              onLogout={requestLogout}
              roles={activePersona ? allRoles : undefined}
              activeRole={activePersona}
              onRoleChange={setActivePersona}
            />
          </div>
        </AppChromeHeader>

        <div className="wt-page-scroll min-h-0 flex-1 overflow-y-auto overscroll-y-contain">
          {/* Cap content width on very large / TV screens so line lengths, forms
              and tables stay readable instead of stretching edge-to-edge. Below
              ~2000px viewport this has no visible effect. Pulse is a wide working
              area (queues beside review panes), so it uses the whole screen. */}
          <div className={cn("mx-auto w-full lg:h-full", pathname?.startsWith("/dashboard/pulse") ? "max-w-none" : "max-w-[1920px]")}>
            {/* Pages that draw their own heading mark it `data-page-hero` and this one steps aside (see globals.css). */}
            <div className="wt-chrome-title">
              <h1>{breadcrumb.title}</h1>
              {"description" in breadcrumb && breadcrumb.description ? <p className="wt-page-description">{breadcrumb.description}</p> : null}
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
