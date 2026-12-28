"use client";

import { Bell } from "lucide-react";
import { useCallback, useState } from "react";

import { NotificationRow } from "@/components/dashboard/shell/NotificationRow";
import { HEADER_ICON_BUTTON_CLASS } from "@/components/dashboard/ui/sidebarLayout";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverPortal, PopoverPositioner, PopoverTrigger } from "@/components/ui/popover";
import { SHELL_COPY } from "@/constants/shell";
import { useNotificationsMenu } from "@/hooks/navigation/useNotificationsMenu";
import { notificationRowId } from "@/utils/notifications";
import { cn } from "@/lib/utils";

const ALL = "All";

/** The header bell and its list. The data, polling and actions live in useNotificationsMenu. */
export function NotificationsMenu({
  userEmail,
  hasHrAccess,
  notificationRoles,
  canActOnRequests,
}: {
  userEmail: string | undefined;
  hasHrAccess: boolean;
  notificationRoles: string[];
  canActOnRequests: boolean;
}) {
  // UI state: whether the panel is open.
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const menu = useNotificationsMenu({ userEmail, hasHrAccess, notificationRoles, onNavigate: close });

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) void menu.reload();
      }}
    >
      <PopoverTrigger className={HEADER_ICON_BUTTON_CLASS} aria-label={menu.unread ? SHELL_COPY.unread(menu.unread) : SHELL_COPY.notifications}>
        <Bell className="size-[18px]" strokeWidth={1.75} aria-hidden />
        {menu.unread ? (
          <span aria-hidden className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-wt-danger px-1 text-2xs font-semibold leading-none ring-2 ring-wt-surface-1 text-wt-surface-1 tabular-nums">
            {menu.unread > 9 ? "9+" : menu.unread}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverPositioner side="bottom" align="end" sideOffset={6}>
          <PopoverContent className="w-[min(24rem,calc(100vw-1rem))] overflow-hidden">
            <div className="flex items-center justify-between border-b border-wt-border py-2 pl-3 pr-2">
              <h2 className="text-base font-semibold text-wt-text">{SHELL_COPY.notifications}</h2>
              <Button variant="ghost" size="xs" onClick={() => void menu.markAllRead()} disabled={menu.busy || !menu.unread}>{SHELL_COPY.markAllRead}</Button>
            </div>
            {menu.total ? (
              <div role="group" aria-label={SHELL_COPY.notificationsFilter} className="flex gap-1 overflow-x-auto border-b border-wt-border px-2 py-1.5 [scrollbar-width:none]">
                {menu.filterOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={menu.filter === option.value}
                    onClick={() => menu.setFilter(option.value)}
                    className={cn(
                      "min-h-7 shrink-0 cursor-pointer whitespace-nowrap rounded-md px-2 text-xs font-medium transition-colors",
                      menu.filter === option.value ? "bg-wt-brand-soft text-wt-brand" : "text-wt-text-muted hover:bg-wt-surface-3"
                    )}
                  >
                    {option.label} {option.count ? <span className="tabular-nums">{option.count}</span> : null}
                  </button>
                ))}
              </div>
            ) : null}
            <div className="max-h-[min(26rem,60dvh)] overflow-y-auto">
              {menu.loading && !menu.total ? (
                <p role="status" className="px-3 py-8 text-center text-sm text-wt-text-muted">{SHELL_COPY.loadingNotifications}</p>
              ) : menu.error ? (
                <div role="alert" className="flex flex-col items-center gap-2 px-3 py-6 text-center text-sm text-wt-danger">
                  {menu.error}
                  <Button variant="outline" size="sm" onClick={() => void menu.reload()}>{SHELL_COPY.retry}</Button>
                </div>
              ) : menu.rows.length ? (
                <ul className="divide-y divide-wt-border">
                  {menu.rows.map((row, index) => (
                    <NotificationRow
                      key={notificationRowId(row) || `row-${index}`}
                      row={row}
                      projectNameByCode={menu.projectNameByCode}
                      notificationRoles={notificationRoles}
                      canActOnRequests={canActOnRequests}
                      busy={menu.busy}
                      onOpen={() => void menu.openRow(row)}
                      onMarkRead={(id) => void menu.markRead(id)}
                      onDone={() => void menu.reload()}
                    />
                  ))}
                </ul>
              ) : (
                <p className="px-3 py-8 text-center text-sm text-wt-text-muted">{menu.filter === ALL ? SHELL_COPY.noNotifications : SHELL_COPY.noFiltered(menu.filter)}</p>
              )}
            </div>
          </PopoverContent>
        </PopoverPositioner>
      </PopoverPortal>
    </Popover>
  );
}
