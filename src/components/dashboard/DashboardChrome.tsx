"use client";

import { TelemetryHost } from "@/components/telemetry/TelemetryHost";
import { KnotPet } from "@/components/mascot/KnotPet";
import { SeasonalHost } from "@/components/seasonal/SeasonalHost";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { hrmsService, type NotificationItem } from "@/services/hrms.service";
import {
  formatNotificationTimestamp,
  resolveNotificationDisplayCopy,
  notificationIsRead,
  notificationRowId,
  parseNotificationItems,
  dedupeLeaveRequestNotifications,
} from "@/utils/notifications";
import { toPagedRows } from "@/utils/apiRows";
import { NotificationQuickActions } from "@/components/dashboard/NotificationQuickActions";
import {
  notificationCategoryLabel,
  notificationGroupLabel,
  notificationType,
  resolveNotificationHref,
  NOTIFICATION_GROUP_ORDER,
} from "@/utils/notificationNavigation";
import {
  dashboardNavigation,
  filterVisibleNavigation,
  dashboardPageTitle,
  getDashboardSectionLabel,
} from "@/constants/dashboardNavigation";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { DropdownSelect } from "@/components/dashboard/ui/DropdownSelect";
import { formatRoleLabel } from "@/utils/roles";
import { cleanEmployeeName } from "@/utils/employeeDirectory";
import { shouldSkipSelfProfileFetch } from "@/utils/selfProfile";
import { selfProfileQueryKey } from "@/hooks/useSelfProfile";
import { dashboardHref, isDashboardNavChildActive } from "@/constants/routes";
import { learningSubNav, LEARNING_BASE } from "@/constants/learningNav";
import { useDashboardNav } from "@/components/dashboard/DashboardNavContext";

import { applyResolvedTheme } from "@/utils/dashboard/theme";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { DATA_CHANGED, DATA_REVISION_KEY } from "@/lib/dataRefresh";
import { HeaderSearch } from "@/components/dashboard/HeaderSearch";
import { appBreadcrumb } from "@/constants/sidebarNavigation";
import { useSidebarBadges } from "@/hooks/navigation/useSidebarBadges";
import { AppNavButtons } from "@/components/dashboard/AppNavButtons";
import { ReportBugButton } from "@/components/dashboard/bug-reports/ReportBugButton";
import { LogoutConfirmDialog } from "@/components/auth/LogoutConfirmDialog";
import { useUserPreferences } from "@/context/UserPreferencesContext";
import { AppChromeHeader } from "@/components/dashboard/ui/AppChromeHeader";
import { DASHBOARD_HEADER_MENU_BUTTON_CLASS } from "@/components/dashboard/ui/sidebarLayout";

const HEADER_ICON_BUTTON_CLASS =
  "flex size-10 cursor-pointer items-center justify-center rounded-xl text-wt-text transition-colors hover:bg-wt-surface-3";

function IconMenu({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`h-5 w-5 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

function IconBell({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`h-5 w-5 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5" />
      <path d="M9 17a3 3 0 0 0 6 0" />
    </svg>
  );
}

function IconCheck({ className = "" }: { className?: string }) {
  return (
    <svg className={`h-4 w-4 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function extractRoleFromNotificationMessage(message: string): string {
  const pipeMatch = message.match(/\|\s*([^|]+?)\s+submitted/i);
  if (pipeMatch?.[1]) return pipeMatch[1].trim();
  const roleWordMatch = message.match(/\b(HR|Manager|Employee|Emp|Admin|Finance)\b/i);
  return roleWordMatch?.[1] ? roleWordMatch[1].trim() : "—";
}

export function DashboardChrome({ children }: { children: ReactNode }) {
  const { user, allRoles, activePersona, setActivePersona, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    activeSection,
    expandedSection,
    toggleExpandedSection,
  } = useDashboardNav();

  const userRoles = user?.roles ?? [];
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
  const isHrPortalUser =
    (userRoles.includes("ROLE_HR") || userRoles.includes("ROLE_ADMIN")) &&
    !userRoles.includes("ROLE_EMPLOYEE");
  const { isOffboarded, isServingNotice, requiresExitSurvey, requiresSelfOnboarding, profile } =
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

  const visibleNavigation = useMemo(() => {
    return filterVisibleNavigation(dashboardNavigation, userRoles, {
      hasHrAccess,
      hasAccountManagerAccess,
      showExitSurveyNav: requiresExitSurvey,
      requiresSelfOnboarding,
    });
  }, [
    userRoles,
    hasHrAccess,
    hasAccountManagerAccess,
    requiresExitSurvey,
    requiresSelfOnboarding,
  ]);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState<string | null>(null);
  const [notificationFilter, setNotificationFilter] = useState<string>("All");
  const [projectNameByCode, setProjectNameByCode] = useState<Map<string, string>>(
    () => new Map()
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const notificationsPanelRef = useRef<HTMLDetailsElement>(null);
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
    const onDocMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notificationsPanelRef.current?.contains(target)) return;

      if (notificationsPanelRef.current?.open) {
        notificationsPanelRef.current.open = false;
      }
    };

    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, []);

  useEffect(() => {
    applyResolvedTheme(resolvedTheme);
  }, [resolvedTheme]);

  const userEmail = user?.email;
  const loadNotifications = useCallback(async () => {
    setNotificationsLoading(true);
    setNotificationsError(null);
    try {
      const [res, projectsRes] = await Promise.all([
        hrmsService.getNotifications({ page: "0", size: "50" }),
        // /projects/all is HR/Admin-only on the backend — calling it for every
        // role guaranteed a 403 on every notification load for every other
        // employee (console noise, a wasted request, and the project-code ->
        // name lookup below silently never populating for them either).
        hasHrAccess
          ? hrmsService.getAllProjects({ page: "0", size: "500" }).catch(() => null)
          : Promise.resolve(null),
      ]);
      const items = dedupeLeaveRequestNotifications(
        parseNotificationItems(res.data ?? res)
      );
      setNotifications(items);

      if (projectsRes) {
        const next = new Map<string, string>();
        for (const row of toPagedRows(projectsRes.data ?? projectsRes)) {
          const code = String(row.project_code ?? row.projectCode ?? "")
            .trim()
            .toUpperCase();
          const name = String(row.project_name ?? row.projectName ?? "").trim();
          if (code && name) next.set(code, name);
        }
        if (next.size) setProjectNameByCode(next);
      }

      // Cache-invalidating notification types: an unread one of these means
      // something HR/Admin changed server-side that the employee's own
      // (sticky, 5-minute-stale) self-profile cache would otherwise keep
      // showing stale — e.g. their Employee ID (GWID) was just changed and
      // must "reflect immediately" rather than wait out the cache.
      const CACHE_INVALIDATING_NOTIFICATION_TYPES = new Set([
        "EXIT_INTERVIEW_REMINDER",
        "EMPLOYEE_ID_UPDATED",
      ]);
      if (
        items.some(
          (row) =>
            CACHE_INVALIDATING_NOTIFICATION_TYPES.has(String(row.type ?? "").toUpperCase()) &&
            !notificationIsRead(row)
        )
      ) {
        void queryClient.invalidateQueries({ queryKey: selfProfileQueryKey(userEmail) });
      }
    } catch (error) {
      setNotifications([]);
      setNotificationsError(
        error instanceof Error ? error.message : "Could not load notifications."
      );
    } finally {
      setNotificationsLoading(false);
    }
  }, [queryClient, userEmail, hasHrAccess]);

  const handleNotificationClick = useCallback(
    async (row: NotificationItem) => {
      const href = resolveNotificationHref(row, { userRoles: notificationRoles });
      if (!href) return;

      const id = notificationRowId(row);
      if (id && !notificationIsRead(row)) {
        try {
          await hrmsService.markNotificationRead(id);
          setNotifications((current) =>
            current.map((item) =>
              notificationRowId(item) === id ? { ...item, is_read: true } : item
            )
          );
        } catch {
          /* Navigate even if mark-read fails */
        }
      }

      if (notificationsPanelRef.current) {
        notificationsPanelRef.current.open = false;
      }
      router.push(href);
    },
    [router, notificationRoles]
  );

  useEffect(() => {
    void loadNotifications();
    // Soft poll — avoid competing with page data fetches on every focus.
    const intervalId = window.setInterval(() => {
      void loadNotifications();
    }, 120_000);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [loadNotifications]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => { clearTimeout(timer); timer = setTimeout(() => { void loadNotifications(); }, 300); };
    const storage = (event: StorageEvent) => { if (event.key === DATA_REVISION_KEY) refresh(); };
    window.addEventListener(DATA_CHANGED, refresh);
    window.addEventListener("storage", storage);
    return () => { clearTimeout(timer); window.removeEventListener(DATA_CHANGED, refresh); window.removeEventListener("storage", storage); };
  }, [loadNotifications]);

  const runAction = useCallback(async (label: string, fn: () => Promise<unknown>) => {
    setActionLoading(true);
    try {
      await fn();
    } finally {
      setActionLoading(false);
    }
  }, []);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((row) => !notificationIsRead(row)).length,
    [notifications]
  );

  // Filter chips — only for groups actually present, so the row doesn't show
  // seven mostly-empty options. "Unread" is a separate axis from category.
  const notificationFilterOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const row of notifications) {
      const group = notificationGroupLabel(notificationCategoryLabel(row));
      counts.set(group, (counts.get(group) ?? 0) + 1);
    }
    const present = NOTIFICATION_GROUP_ORDER.filter((group) => counts.has(group));
    return [
      { value: "All", label: "All", count: notifications.length },
      { value: "Unread", label: "Unread", count: unreadNotificationCount },
      ...present.map((group) => ({ value: group, label: group, count: counts.get(group) ?? 0 })),
    ];
  }, [notifications, unreadNotificationCount]);

  // A category chip can vanish (its last notification got read/cleared) while
  // still selected — fall back to "All" without a state-syncing effect.
  const effectiveNotificationFilter = notificationFilterOptions.some(
    (opt) => opt.value === notificationFilter
  )
    ? notificationFilter
    : "All";

  const filteredNotificationRows = useMemo(() => {
    if (effectiveNotificationFilter === "All") return notifications;
    if (effectiveNotificationFilter === "Unread") {
      return notifications.filter((row) => !notificationIsRead(row));
    }
    return notifications.filter(
      (row) => notificationGroupLabel(notificationCategoryLabel(row)) === effectiveNotificationFilter
    );
  }, [notifications, effectiveNotificationFilter]);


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
    hasDmAccess,
    hasHrAccess,
    hasManagerAccess,
    isLearningRoute,
    isNavChildActive,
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
    // Training detail pages (/trainings/<id>) have no nav item of their own —
    // same fallback the sidebar highlight uses for them.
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

  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);

  useEffect(() => {
    setMobileNavOpen(false);
    if (notificationsPanelRef.current?.open) {
      notificationsPanelRef.current.open = false;
    }
  }, [pathname]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileNavOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileNavOpen]);

  return (
    <div className="wt-app-shell flex h-dvh overflow-hidden text-wt-text">
      {/* First stop for keyboard and screen-reader users: jump past the sidebar and header to the page. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-xl focus:bg-[var(--wt-brand)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[var(--wt-brand-text)] focus:shadow-lg"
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
        user={user}
        profile={profile}
        displayName={sidebarDisplayName}
        roleLabel={formatRoleLabel(activePersona ?? userRoles[0] ?? "")}
        canAccessProfile={canAccessProfile}
        isOffboarded={isOffboarded}
        onLogout={requestLogout}
        accountSlot={
          activePersona ? (
            <div className="rounded-xl bg-[var(--wt-sidebar-hover-bg)] p-2">
              <p className="mb-1 px-0.5 text-[11px] font-medium text-[var(--wt-sidebar-text-faint)]">Acting as</p>
              <DropdownSelect
                value={activePersona}
                onChange={(next) => {
                  setActivePersona(next);
                  closeMobileNav();
                }}
                options={allRoles.map((role) => ({ value: role, label: formatRoleLabel(role) }))}
                variant="compact"
                className="w-full"
                contentClassName="w-auto min-w-[10rem]"
                aria-label="Switch active role"
                clearSelectionOnEmptyInput={false}
              />
            </div>
          ) : null
        }
      />

      <LogoutConfirmDialog
        open={logoutConfirmOpen}
        loading={logoutLoading}
        onCancel={cancelLogout}
        onConfirm={() => void confirmLogout()}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-wt-page-bg">
        <AppChromeHeader>
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <button
              type="button"
              className={DASHBOARD_HEADER_MENU_BUTTON_CLASS}
              aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              <IconMenu />
            </button>
            <AppNavButtons />
            <nav aria-label="Breadcrumb" className="min-w-0 text-[15px]">
              <ol className="flex min-w-0 items-center gap-2 text-wt-text-muted">
                <li className="hidden shrink-0 sm:block">{breadcrumb.section ?? "WebTrak"}</li>
                <li aria-hidden className="hidden shrink-0 text-wt-text-faint sm:block">/</li>
                <li className="min-w-0 truncate font-medium text-wt-text" aria-current="page">
                  {breadcrumb.page}
                </li>
              </ol>
            </nav>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <HeaderSearch />
            <ReportBugButton />
            <details
              ref={notificationsPanelRef}
              className="group relative"
              onToggle={(e) => {
                const el = e.currentTarget as HTMLDetailsElement;
                if (el.open) {
                  void loadNotifications().catch(() => setNotifications([]));
                }
              }}
            >
              <summary className={`relative cursor-pointer list-none ${HEADER_ICON_BUTTON_CLASS} [&::-webkit-details-marker]:hidden`}>
                <IconBell className="text-wt-text-muted" />
                {unreadNotificationCount ? (
                  <span
                    className="absolute right-2 top-2 size-2.5 rounded-full border-2 border-wt-surface-1 bg-rose-500"
                    title={`${unreadNotificationCount} unread`}
                    role="status"
                    aria-label={`${unreadNotificationCount} unread notifications`}
                  />
                ) : null}
              </summary>
              <div className="absolute right-0 top-[calc(100%+6px)] z-50 w-[min(380px,calc(100vw-1rem))] rounded-2xl border border-wt-border bg-wt-surface-1 p-2 shadow-[var(--wt-shadow-lg)] dark:border-wt-border-md dark:shadow-none max-sm:fixed max-sm:inset-x-2 max-sm:top-[calc(3.25rem+env(safe-area-inset-top,0px))] max-sm:w-auto">
                <div className="flex items-center justify-between px-3 py-2 border-b border-wt-border mb-1">
                  <h3 className="font-semibold text-wt-text text-base">Notifications</h3>
                  <button type="button" className="text-xs font-medium text-[var(--wt-brand)] hover:text-[var(--wt-brand-hover)] transition-colors disabled:opacity-40" onClick={() =>
                      runAction("Mark all notifications read", async () => {
                        try {
                          await hrmsService.markAllNotificationsRead();
                        } catch {
                          /* Silently ignore — non-critical action */
                        }
                        await loadNotifications();
                      })
                    }
                    disabled={actionLoading || !notifications.length}
                  >
                    Read All
                  </button>
                </div>
                {notifications.length ? (
                  <div className="flex gap-1.5 overflow-x-auto px-3 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {notificationFilterOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setNotificationFilter(opt.value)}
                        className={cn(
                          "shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                          effectiveNotificationFilter === opt.value
                            ? "border-[color-mix(in_srgb,var(--wt-brand)_35%,transparent)] bg-[var(--wt-brand-soft)] text-[var(--wt-brand)] dark:border-wt-brand/40 dark:bg-wt-surface-3 dark:text-wt-brand"
                            : "border-transparent bg-wt-surface-2 text-wt-text-muted hover:bg-wt-surface-3"
                        )}
                      >
                        {opt.label} {opt.count ? <span className="tabular-nums opacity-70">{opt.count}</span> : null}
                      </button>
                    ))}
                  </div>
                ) : null}
                <div className="max-h-[320px] overflow-auto">
                  {notificationsLoading && !notifications.length ? (
                    <p className="text-sm text-wt-text-muted px-3 py-4 text-center">Loading notifications…</p>
                  ) : notificationsError ? (
                    <p className="text-sm text-rose-600 dark:text-rose-400 px-3 py-4 text-center">{notificationsError}</p>
                  ) : filteredNotificationRows.length ? (
                    filteredNotificationRows.map((row, idx) => {
                      const id = notificationRowId(row);
                      const isRead = notificationIsRead(row);
                      const { title, message } = resolveNotificationDisplayCopy(row, projectNameByCode);
                      const createdAt = formatNotificationTimestamp(row.created_at);
                      const categoryLabel = notificationCategoryLabel(row);
                      const roleLabel =
                        categoryLabel !== "—"
                          ? categoryLabel
                          : extractRoleFromNotificationMessage(message);
                      const href = resolveNotificationHref(row, { userRoles: notificationRoles });
                      const isNavigable = Boolean(href);

                      const badgeClass =
                        /leave|wfh/i.test(roleLabel)
                          ? "bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400"
                          : /time.?log/i.test(roleLabel)
                            ? "bg-blue-50 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400"
                            : /exit|survey/i.test(roleLabel)
                              ? "bg-purple-50 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400"
                              : "bg-wt-surface-2 text-wt-text-muted dark:bg-wt-surface-3";

                      return (
                        <div
                          key={id ? `notification-${id}` : `notification-${idx}`}
                          role={isNavigable ? "button" : undefined}
                          tabIndex={isNavigable ? 0 : undefined}
                          onClick={() => {
                            if (isNavigable) void handleNotificationClick(row);
                          }}
                          onKeyDown={(event) => {
                            if (!isNavigable) return;
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              void handleNotificationClick(row);
                            }
                          }}
                          className={cn(
                            "p-3 rounded-xl hover:bg-wt-surface-2 transition-all duration-150 group cursor-pointer border-b border-wt-border last:border-0",
                            isNavigable && "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color-mix(in_srgb,var(--wt-brand)_35%,transparent)]"
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${badgeClass}`}>
                                  {roleLabel}
                                </span>
                                {createdAt ? (
                                  <span className="text-xs text-wt-text-muted ml-auto">{createdAt}</span>
                                ) : null}
                              </div>
                              {title && title !== message ? (
                                <p className="font-medium text-wt-text text-sm mt-1">{title}</p>
                              ) : null}
                              <p className="text-xs text-wt-text-muted line-clamp-2 mt-0.5 leading-relaxed">{message}</p>
                              {!isRead && notificationType(row) === "LEAVE_REQUEST" && canActOnRequests ? (
                                <NotificationQuickActions
                                  message={message}
                                  reviewHref={href}
                                  onDone={() => void loadNotifications()}
                                />
                              ) : null}
                            </div>
                            {!isRead && id ? (
                              <button
                                type="button"
                                className="shrink-0 mt-1 size-6 rounded-full flex items-center justify-center text-wt-text-faint hover:text-[var(--wt-brand)] hover:bg-[var(--wt-brand-soft)] dark:hover:bg-wt-surface-2 transition-all opacity-0 group-hover:opacity-100 focus-visible:opacity-100 disabled:opacity-0"
                                disabled={actionLoading}
                                 onClick={(event) => {
                                   event.stopPropagation();
                                   runAction("Mark notification read", async () => {
                                     try {
                                       await hrmsService.markNotificationRead(id);
                                     } catch {
                                       /* Silently ignore — non-critical action */
                                     }
                                     await loadNotifications();
                                   });
                                 }}
                                title="Mark as read"
                              >
                                <IconCheck className="size-3.5" />
                              </button>
                            ) : null}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-sm text-wt-text-muted px-3 py-4 text-center">
                      {effectiveNotificationFilter === "All"
                        ? "No notifications."
                        : `No ${effectiveNotificationFilter.toLowerCase()} notifications.`}
                    </p>
                  )}
                </div>
              </div>
            </details>
          </div>
        </AppChromeHeader>

        <div className="wt-page-scroll min-h-0 flex-1 overflow-y-auto overscroll-y-contain">
          {/* Cap content width on very large / TV screens so line lengths, forms
              and tables stay readable instead of stretching edge-to-edge. Below
              ~2000px viewport this has no visible effect. Pulse is a wide working
              area (queues beside review panes), so it uses the whole screen. */}
          <div className={cn("mx-auto w-full lg:h-full", pathname?.startsWith("/dashboard/pulse") ? "max-w-none" : "max-w-[2000px]")}>
            {/* Pages that draw their own heading mark it `data-page-hero` and this one steps aside (see globals.css). */}
            <div className="wt-chrome-title px-4 pt-5 sm:px-5 md:px-8 md:pt-7">
              <h1 className="text-[1.5rem] font-semibold leading-tight tracking-[-0.02em] text-wt-text">{breadcrumb.title}</h1>
              {"description" in breadcrumb && breadcrumb.description ? <p className="mt-1 text-sm text-wt-text-muted">{breadcrumb.description}</p> : null}
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
