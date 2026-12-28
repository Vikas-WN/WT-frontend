import { CalendarPlus, Clock, DoorOpen, type LucideIcon, ReceiptText, UserPlus, HouseWifi } from "lucide-react";

import { DASHBOARD_ROUTES } from "@/constants/routes";

export const SHELL_COPY = {
  product: "WebTrak",
  home: "WebTrak, go to home",
  breadcrumb: "Breadcrumb",
  navigation: "Main navigation",
  workspace: "Workspace navigation",
  openNavigation: "Open navigation menu",
  closeNavigation: "Close navigation",
  collapse: "Collapse sidebar",
  expand: "Expand sidebar",
  searchLabel: "Search or jump to",
  searchDialog: "Search WebTrak",
  closeSearch: "Close search",
  searchShort: "Search or jump to…",
  create: "New",
  createLabel: "Create something new",
  notifications: "Notifications",
  notificationsFilter: "Filter notifications",
  markAllRead: "Mark all read",
  markRead: "Mark as read",
  loadingNotifications: "Loading notifications…",
  noNotifications: "You're all caught up.",
  noFiltered: (filter: string) => `No ${filter.toLowerCase()} notifications.`,
  retry: "Try again",
  unread: (count: number) => `${count} unread notifications`,
  actingAs: "Acting as",
  actingAsHint: "What you see and can do follows this role.",
} as const;

export interface QuickCreateAction {
  id: string;
  label: string;
  hint: string;
  href: string;
  icon: LucideIcon;
  /** Only for these roles; everyone when left out. The page and the backend still check. */
  roles?: readonly string[];
}

/** The header's "New" menu. Each entry opens the page that already owns the task. */
export const QUICK_CREATE_ACTIONS: readonly QuickCreateAction[] = [
  { id: "timelog", label: "Time log", hint: "Add hours for a day", href: DASHBOARD_ROUTES.timelog, icon: Clock },
  { id: "leave", label: "Leave request", hint: "Ask for time off", href: DASHBOARD_ROUTES.leave, icon: CalendarPlus },
  { id: "wfh", label: "Work from home", hint: "Ask to work from home", href: DASHBOARD_ROUTES.wfh, icon: HouseWifi },
  { id: "expense", label: "Expense claim", hint: "Claim back what you spent", href: DASHBOARD_ROUTES.expenses, icon: ReceiptText },
  { id: "room", label: "Room booking", hint: "Book a meeting room", href: DASHBOARD_ROUTES["meeting-rooms"], icon: DoorOpen },
  { id: "employee", label: "Employee", hint: "Create and invite a new hire", href: DASHBOARD_ROUTES.employee, icon: UserPlus, roles: ["ROLE_HR", "ROLE_ADMIN"] },
];
