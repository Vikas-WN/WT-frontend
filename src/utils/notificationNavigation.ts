import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { NotificationItem } from "@/services/hrms.service";
import { normalizeRoles } from "@/utils/roles";
import { normalizeToApiDate } from "@/utils/apiDate";

const COMP_OFF_SELF = "/dashboard/leave?tab=comp-off";
const LEARNING_SCORES = "/dashboard/learning-development";

type NotificationRouteContext = {
  userRoles?: string[];
};

function readNotificationType(row: NotificationItem | Record<string, unknown>): string {
  return String(row.type ?? (row as Record<string, unknown>).notification_type ?? "")
    .trim()
    .toUpperCase();
}

function readNotificationMessage(row: NotificationItem | Record<string, unknown>): string {
  return String(
    (row as NotificationItem).message ?? (row as Record<string, unknown>).message ?? ""
  );
}

/** COMP_OFF_REQUEST/COMP_OFF_APPROVED/COMP_OFF_REJECTED cover both earning
 *  comp-off (crediting a worked weekend) and spending it (usage) — the
 *  backend sends the same notification_type for both, so the only signal
 *  distinguishing them is the "credit" wording the earn flow always includes
 *  in its title/message (see comp_off_earn_service.py), which the usage flow
 *  never uses. */
function isCompOffEarnNotification(row: NotificationItem | Record<string, unknown>): boolean {
  const title = String((row as NotificationItem).title ?? (row as Record<string, unknown>).title ?? "");
  const message = readNotificationMessage(row);
  return /credit/i.test(title) || /credit/i.test(message);
}

function hasAnyRole(roles: string[], candidates: string[]): boolean {
  const normalized = normalizeRoles(roles);
  return candidates.some((role) => normalized.includes(role));
}

function isRequestApprover(roles: string[]): boolean {
  return hasAnyRole(roles, ["ROLE_HR", "ROLE_ADMIN", "ROLE_MANAGER", "ROLE_DM", "ROLE_AM"]);
}

function isHrOrAdmin(roles: string[]): boolean {
  return hasAnyRole(roles, ["ROLE_HR", "ROLE_ADMIN"]);
}

function notificationSenderEmail(
  row: NotificationItem | Record<string, unknown>
): string | null {
  const raw =
    (row as NotificationItem).sender_email ??
    (row as Record<string, unknown>).senderEmail ??
    (row as Record<string, unknown>).sender_email;
  const email = String(raw ?? "").trim().toLowerCase();
  return email || null;
}

/** The page link the backend stored on the notification, when it is a safe
 *  in-app dashboard path (never an external URL). */
function storedActionUrl(row: NotificationItem | Record<string, unknown>): string | null {
  const raw = String(
    (row as NotificationItem).action_url ?? (row as Record<string, unknown>).actionUrl ?? ""
  ).trim();
  return raw.startsWith("/dashboard/") && !raw.startsWith("//") ? raw : null;
}

/** "(week of 21/09/2026)" or "(21/09/2026)" in a timelog-submitted message →
 *  the submitted date range (a week is Mon–Fri, as the backend submits it). */
export function parseTimelogSubmittedPeriod(message: string): { from: string; to: string } | null {
  const text = String(message ?? "");
  const pad = (n: number) => String(n).padStart(2, "0");
  const dmy = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  const toDate = (s: string) => {
    const [dd, mm, yyyy] = s.split("/").map(Number);
    const d = new Date(yyyy, mm - 1, dd);
    return Number.isNaN(d.getTime()) ? null : d;
  };
  const week = text.match(/\(week of (\d{1,2}\/\d{1,2}\/\d{4})\)/i);
  if (week) {
    const start = toDate(week[1]);
    if (!start) return null;
    const end = new Date(start);
    end.setDate(end.getDate() + 4);
    return { from: dmy(start), to: dmy(end) };
  }
  const day = text.match(/\((\d{1,2}\/\d{1,2}\/\d{4})\)/);
  if (day) {
    const d = toDate(day[1]);
    return d ? { from: dmy(d), to: dmy(d) } : null;
  }
  return null;
}

function timelogTeamHrefForEmployee(
  employeeEmail: string | null,
  period: { from: string; to: string } | null = null
): string {
  const base = DASHBOARD_ROUTES["timelog-team"];
  if (!employeeEmail) return base;
  const params = new URLSearchParams({ employee: employeeEmail });
  if (period) {
    params.set("from", period.from);
    params.set("to", period.to);
  }
  return `${base}?${params.toString()}`;
}

/** Extract the log date from a timelog approved/rejected notification message
 *  (backend sends both "on 2026-05-20" and "on 20/05/2026" depending on which
 *  code path created it — TimeLogService.update_status_single vs _batch). */
export function parseTimelogNotificationDeepLink(message: string): { date: string | null } {
  const match = String(message ?? "").match(
    /\bon\s+(\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{4})\b/i
  );
  return { date: match?.[1] ?? null };
}

/** Extract leave/WFH deep-link fields from a notification message. */
export function parseLeaveNotificationDeepLink(message: string): {
  requestId: string | null;
  from: string | null;
  to: string | null;
} {
  const text = String(message ?? "");
  const idMatch = text.match(/request\s*#\s*(\d+)/i);
  const datePattern = /\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{4}/;
  const rangeMatch = text.match(
      new RegExp(`from\\s+(${datePattern.source})\\s+to\\s+(${datePattern.source})`, "i")
  );
  return {
    requestId: idMatch?.[1] ?? null,
    from: rangeMatch ? normalizeToApiDate(rangeMatch[1]) || null : null,
    to: rangeMatch ? normalizeToApiDate(rangeMatch[2]) || null : null,
  };
}

const MONTH_NAMES = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

/** Pull a "<Month> <Year>" (e.g. "May 2026") out of free text → 1-based month. */
export function parseMonthYearFromText(
  text: string
): { year: number; month: number } | null {
  const match = String(text ?? "")
    .toLowerCase()
    .match(
      /\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{4})\b/
    );
  if (!match) return null;
  return { year: Number(match[2]), month: MONTH_NAMES.indexOf(match[1]) + 1 };
}

function withLeaveDeepLink(
  basePath: string,
  row: NotificationItem | Record<string, unknown>,
  tab: string,
  requestType?: string
): string {
  const { requestId, from, to } = parseLeaveNotificationDeepLink(readNotificationMessage(row));
  const params = new URLSearchParams();
  params.set("tab", tab);
  // Prefer request id when present (legacy messages). Otherwise pass dates so the
  // leave page can highlight the matching row without clamping list filters.
  if (requestId) params.set("requestId", requestId);
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  if (requestType?.trim()) params.set("requestType", requestType.trim().toUpperCase());
  return `${basePath}?${params.toString()}`;
}

/** Human-readable category for the notification badge. */
export function notificationCategoryLabel(
  row: NotificationItem | Record<string, unknown>
): string {
  const type = readNotificationType(row);
  switch (type) {
    case "LEAVE_REQUEST":
    case "LEAVE_APPROVED":
    case "LEAVE_REJECTED":
    case "LEAVE_APPROVAL_REMINDER":
    case "LEAVE_AUTO_APPROVED":
    case "LOP_LEAVE_REQUEST":
    case "REQUEST_DECISION_UNDONE":
    case "REQUEST_CANCELLED":
      return "Leave";
    case "WFH_REQUEST":
    case "WFH_APPROVED":
    case "WFH_REJECTED":
      return "WFH";
    case "WFH_EXCEPTION_REQUEST":
    case "WFH_EXCEPTION_APPROVED":
    case "WFH_EXCEPTION_REJECTED":
      return "WFH Exception";
    case "COMP_OFF_REQUEST":
    case "COMP_OFF_APPROVED":
    case "COMP_OFF_REJECTED":
      return "Comp Off";
    case "PROJECT_ASSIGNMENT":
    case "PROJECT_DEALLOCATION":
    case "ALLOCATION_ENDING_REMINDER":
      return "Allocation";
    case "ALLOCATION_EXTENSION_REQUEST":
    case "ALLOCATION_EXTENSION_APPROVED":
    case "ALLOCATION_EXTENSION_REJECTED":
      return "Extend Project Allocation";
    case "TIMELOG_APPROVED":
    case "TIMELOG_REJECTED":
    case "TIMELOG_SUBMITTED":
    case "TIMELOG_REQUEST":
    case "NO_TIME_LOGS":
      return "Time Log";
    case "TRAINING_ASSIGNED":
    case "TRAINING_SCHEDULED":
    case "TRAINING_REMINDER":
    case "TRAINING_WITHDRAWAL_REQUEST":
    case "TRAINING_WITHDRAWAL_APPROVED":
    case "TRAINING_WITHDRAWAL_REJECTED":
    case "TRAINING_ASSESSMENT_ASSIGNED":
    case "TRAINING_DEADLINE_REMINDER":
      return "Training";
    case "TRAINING_MARKS_PUBLISHED":
      return "Training Scores";
    case "EXIT_INTERVIEW_REMINDER":
    case "EXIT_INTERVIEW_SUBMITTED":
      return "Exit Survey";
    case "ONBOARDING_INVITE":
    case "ONBOARDING_COMPLETED":
    case "ONBOARDING_PROFILE_PENDING":
      return "Onboarding";
    case "IMPORT_JOB_COMPLETED":
      return "Uploads";
    case "POLICY_SENT":
    case "POLICY_VIEWED":
    case "POLICY_SIGNED":
    case "POLICY_PENDING_REMINDER":
      return "Policy";
    case "INTERNSHIP_ABOUT_TO_COMPLETE":
      return "Internship";
    case "ANNOUNCEMENT":
      return "Announcement";
    case "TICKET_ASSIGNED":
    case "TICKET_MENTION":
    case "TICKET_UPDATED":
      return "Ticket";
    case "CHAT_MENTION":
      return "Chat";
    case "BUG_REPORTED":
    case "BUG_UPDATED":
      return "Bug report";
    case "API_KEY_SHARE_UPDATED":
      return "App key";
    case "EXPENSE_SUBMITTED":
    case "EXPENSE_NEEDS_PAYMENT":
    case "EXPENSE_REJECTED":
    case "EXPENSE_PAID":
      return "Expense";
    case "OVERWORK_ALERT":
      return "Long weeks";
    case "SECURITY_ALERT":
      return "Security";
    case "EVENT_INVITE":
    case "EVENT_UPDATED":
    case "EVENT_REMINDER":
      return "Event";
    case "FORM_REQUEST":
    case "FORM_REMINDER":
      return "Form";
    case "BIRTHDAY_WISH":
      return "Birthday";
    case "CELEBRATION_WORDS":
      return "Work anniversary";
    case "EMPLOYEE_ID_UPDATED":
      return "Profile";
    case "LOP_REPORT_READY":
      return "LOP Report";
    case "MONTHLY_REVIEW_SUBMITTED":
    case "MONTHLY_REVIEW_MANAGER_SUBMITTED":
    case "MONTHLY_REVIEW_NEEDS_CHANGES":
    case "MONTHLY_REVIEW_NEEDS_MANAGER_REVIEW":
    case "MONTHLY_REVIEW_APPROVED":
    case "MONTHLY_REVIEW_UPDATED":
    case "MONTHLY_REVIEW_DISCUSSION":
      return "Pulse";
    default:
      return "—";
  }
}

/** Coarser bucket a notification's fine-grained category rolls up into, so the
 *  bell panel can group ~20 category labels into a handful of sections
 *  instead of a flat chronological list. Order here doubles as display order
 *  — see `NOTIFICATION_GROUP_ORDER`. */
export function notificationGroupLabel(categoryLabel: string): string {
  switch (categoryLabel) {
    case "Leave":
    case "WFH":
    case "WFH Exception":
    case "Comp Off":
      return "Leave & Time Off";
    case "Time Log":
    case "Long weeks":
      return "Time Logs";
    case "Expense":
      return "Expenses";
    case "Ticket":
      return "Tickets";
    case "Allocation":
    case "Extend Project Allocation":
      return "Allocations";
    case "Training":
    case "Training Scores":
      return "Training";
    case "Pulse":
      return "Performance";
    case "Onboarding":
    case "Exit Survey":
    case "Internship":
    case "Profile":
      return "Employee Lifecycle";
    case "Uploads":
    case "Policy":
    case "LOP Report":
      return "Admin";
    case "Announcement":
    case "Birthday":
      return "Announcements";
    default:
      return "Other";
  }
}

/** Fixed display order for notification groups — keeps the panel's section
 *  order stable regardless of which types happen to be present. Anything not
 *  listed (there shouldn't be anything) sorts last. */
export const NOTIFICATION_GROUP_ORDER = [
  "Leave & Time Off",
  "Time Logs",
  "Expenses",
  "Tickets",
  "Allocations",
  "Announcements",
  "Employee Lifecycle",
  "Training",
  "Performance",
  "Admin",
  "Other",
];

/** Resolve the dashboard path a notification should open. */
export function resolveNotificationHref(
  row: NotificationItem | Record<string, unknown>,
  context: NotificationRouteContext = {}
): string | null {
  // The backend stores the exact page when it knows the record (e.g. the
  // submitted week of one employee's time logs) — always prefer it.
  const stored = storedActionUrl(row);
  if (stored) return stored;

  const type = readNotificationType(row);
  const roles = context.userRoles ?? [];

  switch (type) {
    case "LEAVE_REQUEST":
    case "LOP_LEAVE_REQUEST":
    case "LEAVE_APPROVAL_REMINDER":
      return isRequestApprover(roles)
        ? withLeaveDeepLink(DASHBOARD_ROUTES["leave-team"], row, "team")
        : withLeaveDeepLink(DASHBOARD_ROUTES.leave, row, "my");

    case "LEAVE_APPROVED":
    case "LEAVE_REJECTED":
    case "LEAVE_AUTO_APPROVED":
      return withLeaveDeepLink(DASHBOARD_ROUTES.leave, row, "my");

    case "REQUEST_DECISION_UNDONE":
    case "REQUEST_CANCELLED":
      return isRequestApprover(roles)
        ? withLeaveDeepLink(DASHBOARD_ROUTES["leave-team"], row, "team")
        : withLeaveDeepLink(DASHBOARD_ROUTES.leave, row, "my");

    case "WFH_REQUEST":
    case "WFH_EXCEPTION_REQUEST":
      return isRequestApprover(roles)
        ? withLeaveDeepLink(DASHBOARD_ROUTES["leave-team"], row, "team")
        : withLeaveDeepLink(DASHBOARD_ROUTES.wfh, row, "view");

    case "WFH_APPROVED":
    case "WFH_REJECTED":
    case "WFH_EXCEPTION_APPROVED":
    case "WFH_EXCEPTION_REJECTED":
      return withLeaveDeepLink(DASHBOARD_ROUTES.wfh, row, "view");

    case "COMP_OFF_REQUEST":
      return isRequestApprover(roles)
        ? withLeaveDeepLink(
            DASHBOARD_ROUTES["leave-team"],
            row,
            "team",
            isCompOffEarnNotification(row) ? "COMP_OFF_EARN" : "COMP_OFF"
          )
        : COMP_OFF_SELF;

    case "COMP_OFF_APPROVED":
    case "COMP_OFF_REJECTED":
      return COMP_OFF_SELF;

    case "PROJECT_ASSIGNMENT":
    case "PROJECT_DEALLOCATION":
    case "ALLOCATION_ENDING_REMINDER":
      return isHrOrAdmin(roles) ? DASHBOARD_ROUTES.allocation : DASHBOARD_ROUTES.profile;

    case "ALLOCATION_EXTENSION_REQUEST":
    case "ALLOCATION_EXTENSION_APPROVED":
    case "ALLOCATION_EXTENSION_REJECTED":
      return DASHBOARD_ROUTES["allocation-extension"];

    case "TIMELOG_SUBMITTED":
    case "TIMELOG_REQUEST":
      // Older notifications (no stored link): the employee who submitted
      // (sender) and the period named in the message.
      return timelogTeamHrefForEmployee(
        notificationSenderEmail(row),
        parseTimelogSubmittedPeriod(readNotificationMessage(row))
      );

    case "OVERWORK_ALERT":
      return DASHBOARD_ROUTES["timelog-team"];

    case "CELEBRATION_WORDS":
      return DASHBOARD_ROUTES.celebrations;

    case "EXPENSE_SUBMITTED":
    case "EXPENSE_NEEDS_PAYMENT":
    case "EXPENSE_REJECTED":
    case "EXPENSE_PAID":
      return DASHBOARD_ROUTES.expenses;

    case "NO_TIME_LOGS":
      return DASHBOARD_ROUTES.timelog;

    case "TIMELOG_APPROVED":
    case "TIMELOG_REJECTED": {
      const { date } = parseTimelogNotificationDeepLink(readNotificationMessage(row));
      if (!date) return DASHBOARD_ROUTES.timelog;
      return `${DASHBOARD_ROUTES.timelog}?date=${encodeURIComponent(date)}`;
    }

    case "TRAINING_MARKS_PUBLISHED":
      return LEARNING_SCORES;

    case "TRAINING_ASSIGNED":
    case "TRAINING_SCHEDULED":
    case "TRAINING_REMINDER":
    case "TRAINING_WITHDRAWAL_REQUEST":
    case "TRAINING_WITHDRAWAL_APPROVED":
    case "TRAINING_WITHDRAWAL_REJECTED":
    case "TRAINING_ASSESSMENT_ASSIGNED":
    case "TRAINING_DEADLINE_REMINDER":
      return DASHBOARD_ROUTES.learning;

    case "EXIT_INTERVIEW_REMINDER":
      return DASHBOARD_ROUTES["exit-interview"];

    case "EXIT_INTERVIEW_SUBMITTED":
      return isHrOrAdmin(roles) ? DASHBOARD_ROUTES.offboarding : DASHBOARD_ROUTES["exit-interview"];

    case "ONBOARDING_INVITE":
    case "ONBOARDING_COMPLETED":
    case "ONBOARDING_PROFILE_PENDING":
      return DASHBOARD_ROUTES.employee;

    case "IMPORT_JOB_COMPLETED":
      return DASHBOARD_ROUTES.uploads;

    case "INTERNSHIP_ABOUT_TO_COMPLETE":
      return isHrOrAdmin(roles) ? DASHBOARD_ROUTES.offboarding : DASHBOARD_ROUTES.profile;

    case "POLICY_SENT":
    case "POLICY_VIEWED":
    case "POLICY_SIGNED":
    case "POLICY_PENDING_REMINDER":
      return DASHBOARD_ROUTES.profile;

    case "ANNOUNCEMENT": {
      const id = readNotificationMessage(row).match(/announcement\s*#\s*(\d+)/i)?.[1];
      return id ? `${DASHBOARD_ROUTES.announcements}?announcementId=${id}` : DASHBOARD_ROUTES.announcements;
    }

    case "FORM_REQUEST":
    case "FORM_REMINDER": {
      const id = readNotificationMessage(row).match(/form\s*#\s*(\d+)/i)?.[1];
      return id ? `${DASHBOARD_ROUTES.forms}?formId=${id}` : DASHBOARD_ROUTES.forms;
    }

    case "EVENT_INVITE":
    case "EVENT_UPDATED":
    case "EVENT_REMINDER": {
      const id = readNotificationMessage(row).match(/event\s*#\s*(\d+)/i)?.[1];
      return id ? `${DASHBOARD_ROUTES.events}?eventId=${id}` : DASHBOARD_ROUTES.events;
    }

    case "BUG_REPORTED":
    case "BUG_UPDATED": {
      const bugId = readNotificationMessage(row).match(/bug\s*#\s*(\d+)/i)?.[1];
      return bugId ? `${DASHBOARD_ROUTES["bug-reports"]}?bugId=${bugId}` : DASHBOARD_ROUTES["bug-reports"];
    }

    case "EMPLOYEE_ID_UPDATED":
      return DASHBOARD_ROUTES.profile;

    case "API_KEY_SHARE_UPDATED":
      return DASHBOARD_ROUTES.apps;

    case "LOP_REPORT_READY": {
      const base = DASHBOARD_ROUTES["reports-lop"];
      const period = parseMonthYearFromText(readNotificationMessage(row));
      if (!period) return base;
      return `${base}?year=${period.year}&month=${period.month}`;
    }

    // Open the Pulse tab where the recipient acts on it (see PulseTabLink).
    case "MONTHLY_REVIEW_SUBMITTED":
    case "MONTHLY_REVIEW_NEEDS_MANAGER_REVIEW":
    // A colleague wrote in a review discussion: open the team reviews, where that review is.
    case "MONTHLY_REVIEW_DISCUSSION":
      return `${DASHBOARD_ROUTES.pulse}?tab=team-reviews`;
    case "MONTHLY_REVIEW_MANAGER_SUBMITTED":
      return `${DASHBOARD_ROUTES.pulse}?tab=submissions`;
    case "MONTHLY_REVIEW_NEEDS_CHANGES":
    case "MONTHLY_REVIEW_APPROVED":
      return `${DASHBOARD_ROUTES.pulse}?tab=my-review`;
    case "MONTHLY_REVIEW_UPDATED":
      // Sent to the employee ("HR updated your review for …") and to the
      // manager whose rating was changed ("… your review of X's self review").
      return /'s self review/.test(readNotificationMessage(row))
        ? DASHBOARD_ROUTES.pulse
        : `${DASHBOARD_ROUTES.pulse}?tab=my-review`;

    default:
      return null;
  }
}

export function notificationType(row: NotificationItem | Record<string, unknown>): string {
  return readNotificationType(row);
}
