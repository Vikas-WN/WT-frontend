"use client";

import { Check } from "lucide-react";

import { NotificationQuickActions } from "@/components/dashboard/NotificationQuickActions";
import { SHELL_COPY } from "@/constants/shell";
import type { NotificationItem } from "@/services/hrms.service";
import { notificationCategoryLabel, notificationType, resolveNotificationHref } from "@/utils/notificationNavigation";
import {
  extractRoleFromNotificationMessage,
  formatNotificationTimestamp,
  notificationIsRead,
  notificationRowId,
  resolveNotificationDisplayCopy,
} from "@/utils/notifications";
import { cn } from "@/lib/utils";

const LEAVE_REQUEST_TYPE = "LEAVE_REQUEST";

/** One notification: what it is about, what happened, when, and the approval buttons when it is a request to decide. */
export function NotificationRow({
  row,
  projectNameByCode,
  notificationRoles,
  canActOnRequests,
  busy,
  onOpen,
  onMarkRead,
  onDone,
}: {
  row: NotificationItem;
  projectNameByCode: Map<string, string>;
  notificationRoles: string[];
  canActOnRequests: boolean;
  busy: boolean;
  onOpen: () => void;
  onMarkRead: (id: string) => void;
  onDone: () => void;
}) {
  const id = notificationRowId(row);
  const isRead = notificationIsRead(row);
  const { title, message } = resolveNotificationDisplayCopy(row, projectNameByCode);
  const category = notificationCategoryLabel(row);
  const label = category !== "—" ? category : extractRoleFromNotificationMessage(message);
  const href = resolveNotificationHref(row, { userRoles: notificationRoles });

  const body = (
    <>
      <span className="flex items-baseline gap-2 text-xs text-wt-text-muted">
        <span className="font-medium">{label}</span>
        <span className="ml-auto shrink-0 tabular-nums">{formatNotificationTimestamp(row.created_at)}</span>
      </span>
      {title && title !== message ? (
        <span className={cn("mt-0.5 block text-sm text-wt-text", isRead ? "font-normal" : "font-semibold")}>{title}</span>
      ) : null}
      <span className="mt-0.5 line-clamp-2 text-sm text-wt-text-muted">{message}</span>
    </>
  );

  return (
    <li className={cn("relative py-2.5 pl-6 pr-3", href && "hover:bg-wt-surface-2")}>
      {isRead ? null : <span aria-hidden className="absolute left-2.5 top-4 size-1.5 rounded-full bg-wt-brand" />}
      {href ? (
        <button type="button" onClick={onOpen} className="block w-full cursor-pointer text-left">{body}</button>
      ) : (
        <div>{body}</div>
      )}
      <div className="flex items-end justify-between gap-2">
        {!isRead && canActOnRequests && notificationType(row) === LEAVE_REQUEST_TYPE ? (
          <NotificationQuickActions message={message} reviewHref={href} onDone={onDone} />
        ) : (
          <span />
        )}
        {!isRead && id ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => onMarkRead(id)}
            className="mt-1 inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-sm text-xs font-medium text-wt-text-muted hover:text-wt-brand disabled:opacity-50"
          >
            <Check className="size-3.5" aria-hidden />
            {SHELL_COPY.markRead}
          </button>
        ) : null}
      </div>
    </li>
  );
}
