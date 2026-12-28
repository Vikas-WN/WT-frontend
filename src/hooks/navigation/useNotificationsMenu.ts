"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import { selfProfileQueryKey } from "@/hooks/useSelfProfile";
import { DATA_CHANGED, DATA_REVISION_KEY } from "@/lib/dataRefresh";
import { hrmsService, type NotificationItem } from "@/services/hrms.service";
import { toPagedRows } from "@/utils/apiRows";
import {
  notificationCategoryLabel,
  notificationGroupLabel,
  resolveNotificationHref,
  NOTIFICATION_GROUP_ORDER,
} from "@/utils/notificationNavigation";
import { dedupeLeaveRequestNotifications, notificationIsRead, notificationRowId, parseNotificationItems } from "@/utils/notifications";

/** The header bell: loads the list, polls it softly, filters it and marks rows read. The menu only draws what this returns. */
export function useNotificationsMenu({
  userEmail,
  hasHrAccess,
  notificationRoles,
  onNavigate,
}: {
  userEmail: string | undefined;
  hasHrAccess: boolean;
  notificationRoles: string[];
  /** Called just before opening the page a notification points to, so the menu can close. */
  onNavigate: () => void;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState<string | null>(null);
  const [notificationFilter, setNotificationFilter] = useState<string>("All");
  const [projectNameByCode, setProjectNameByCode] = useState<Map<string, string>>(() => new Map());
  const [actionLoading, setActionLoading] = useState(false);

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

      onNavigate();
      router.push(href);
    },
    [router, notificationRoles, onNavigate]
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

  const runAction = useCallback(async (_label: string, fn: () => Promise<unknown>) => {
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

  const markAllRead = () =>
    runAction("Mark all notifications read", async () => {
      try {
        await hrmsService.markAllNotificationsRead();
      } catch {
        /* Silently ignore — non-critical action */
      }
      await loadNotifications();
    });
  const markRead = (id: string) =>
    runAction("Mark notification read", async () => {
      try {
        await hrmsService.markNotificationRead(id);
      } catch {
        /* Silently ignore — non-critical action */
      }
      await loadNotifications();
    });

  return {
    rows: filteredNotificationRows,
    total: notifications.length,
    unread: unreadNotificationCount,
    loading: notificationsLoading,
    error: notificationsError,
    filter: effectiveNotificationFilter,
    filterOptions: notificationFilterOptions,
    setFilter: setNotificationFilter,
    projectNameByCode,
    busy: actionLoading,
    reload: loadNotifications,
    openRow: handleNotificationClick,
    markAllRead,
    markRead,
  };
}

export type NotificationsMenuState = ReturnType<typeof useNotificationsMenu>;
