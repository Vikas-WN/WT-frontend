import type { SidebarIconName } from "@/constants/sidebarIcons";
import { toTitleCase } from "@/utils/titleCase";
import { ASSET_ADMIN_ROLES } from "@/utils/roles";
import { PULSE_ENABLED } from "@/constants/pulseFeature";

/** External Pulse (RT portal) — sidebar + /dashboard/pulse redirect. */
export const PULSE_EXTERNAL_URL = "https://rtportal.webknot-dev.in/";

export type NavChild = {
  id: string;
  label: string;
  roles: string[];
  icon: SidebarIconName;
};

export type NavGroup = {
  kind: "group";
  id: "employee" | "projects" | "personal" | "engage" | "more";
  label: string;
  icon: SidebarIconName;
  children: NavChild[];
};

export type NavLink = {
  kind: "link";
  id: string;
  label: string;
  roles: string[];
  icon: SidebarIconName;
  externalUrl?: string;
};

export type NavExpandable = {
  kind: "expandable";
  id: string;
  label: string;
  roles: string[];
  icon: SidebarIconName;
  children: Array<{ id: string; label: string; icon?: SidebarIconName; roles?: string[] }>;
};

export type NavItem = NavGroup | NavLink | NavExpandable;

const MORE_ROLES_NO_OFFICE_ADMIN = [
  "ROLE_EMPLOYEE",
  "ROLE_AM",
  "ROLE_MANAGER",
  "ROLE_DM",
  "ROLE_HR",
  "ROLE_ADMIN",
  "ROLE_FINANCE",
];

const ENGAGE_ROLES = [
  "ROLE_EMPLOYEE",
  "ROLE_AM",
  "ROLE_MANAGER",
  "ROLE_DM",
  "ROLE_OFFICE_ADMIN",
  "ROLE_HR",
  "ROLE_ADMIN",
  "ROLE_FINANCE",
];

export const dashboardNavigation: NavItem[] = [
  {
    kind: "link",
    id: "home",
    label: "Home",
    roles: [
      "ROLE_EMPLOYEE",
      "ROLE_AM",
      "ROLE_MANAGER",
      "ROLE_DM",
      "ROLE_HR",
      "ROLE_ADMIN",
      "ROLE_FINANCE",
    ],
    icon: "layoutGrid",
  },
  {
    kind: "link",
    id: "chat",
    label: "Chat",
    roles: ENGAGE_ROLES,
    icon: "messageCircle",
  },
  {
    kind: "group",
    id: "employee",
    label: "Employee",
    icon: "users",
    children: [
      {
        id: "employee",
        label: "Onboarding",
        roles: ["ROLE_HR", "ROLE_ADMIN"],
        icon: "userPlus",
      },
      {
        id: "employee-directory",
        label: "Directory",
        roles: ["ROLE_HR", "ROLE_ADMIN"],
        icon: "bookUser",
      },
      {
        id: "skills-matrix",
        label: "Skills Matrix",
        // The people who staff projects: HR/Admin and the managers.
        roles: ["ROLE_HR", "ROLE_ADMIN", "ROLE_MANAGER", "ROLE_DM", "ROLE_AM"],
        icon: "layoutGrid",
      },
      {
        id: "holiday-calendars",
        label: "Holiday Calendar",
        roles: ["ROLE_HR", "ROLE_ADMIN"],
        icon: "calendarDays",
      },
      {
        id: "offboarding",
        label: "Offboarding",
        roles: ["ROLE_HR"],
        icon: "userMinus",
      },
      {
        id: "compliance",
        label: "Compliance",
        roles: ["ROLE_HR", "ROLE_ADMIN"],
        icon: "shield",
      },
      {
        id: "leave-team",
        label: "Leave Requests",
        roles: ["ROLE_MANAGER", "ROLE_DM", "ROLE_HR", "ROLE_ADMIN"],
        icon: "calendarDays",
      },
      {
        id: "whos-out",
        label: "Who's Out",
        // Managers/DMs see their team; HR/Admin see the whole org. Not an
        // employee self-service view.
        roles: ["ROLE_MANAGER", "ROLE_DM", "ROLE_HR", "ROLE_ADMIN"],
        icon: "calendarRange",
      },
      {
        id: "celebrations",
        label: "Celebrations",
        // HR and Admin manage the Google Chat posts; managers write for their team's work anniversaries.
        roles: ["ROLE_MANAGER", "ROLE_DM", "ROLE_AM", "ROLE_HR", "ROLE_ADMIN"],
        icon: "calendarRange",
      },
      {
        id: "timelog-team",
        label: "Time Logs",
        // Delivery and Account Managers run the manager portal for the projects
        // they own, so the team time-log view belongs to them too. Gating it on
        // ROLE_MANAGER alone hid it from every DM and AM.
        roles: ["ROLE_MANAGER", "ROLE_DM", "ROLE_AM", "ROLE_HR", "ROLE_ADMIN"],
        icon: "clock",
      },
    ],
  },
  {
    kind: "group",
    id: "projects",
    label: "Projects",
    icon: "folder",
    children: [
      // Shown to whoever has a space or may create one: see `showSpaces`.
      { id: "spaces", label: "Spaces", roles: ENGAGE_ROLES, icon: "layoutGrid" },
      {
        id: "clients",
        label: "Clients",
        roles: ["ROLE_HR", "ROLE_ADMIN"],
        icon: "bookUser",
      },
      {
        id: "allocation",
        label: "Project Allocation",
        roles: ["ROLE_HR", "ROLE_ADMIN"],
        icon: "layoutGrid",
      },
      {
        id: "allocation-extension",
        label: "Extend Project Allocation",
        // ROLE_DM was missing: a Delivery Manager runs the allocations on their
        // projects and must be able to raise extensions for them.
        roles: ["ROLE_MANAGER", "ROLE_DM", "ROLE_AM", "ROLE_HR", "ROLE_ADMIN"],
        icon: "calendarRange",
      },
      {
        id: "talent-pool",
        label: "Talent Pool",
        roles: ["ROLE_HR"],
        icon: "users",
      },
    ],
  },
  {
    kind: "group",
    id: "personal",
    label: "Personal",
    icon: "user",
    children: [
      {
        id: "timelog",
        label: "Time Logs",
        roles: ["ROLE_EMPLOYEE", "ROLE_AM", "ROLE_MANAGER", "ROLE_HR", "ROLE_ADMIN"],
        icon: "clock",
      },
      {
        id: "leave",
        label: "Leave Requests",
        roles: ["ROLE_EMPLOYEE", "ROLE_AM", "ROLE_MANAGER", "ROLE_DM", "ROLE_HR", "ROLE_ADMIN"],
        icon: "calendarDays",
      },
      {
        id: "wfh",
        label: "Work From Home",
        roles: ["ROLE_EMPLOYEE", "ROLE_AM", "ROLE_MANAGER", "ROLE_DM", "ROLE_HR", "ROLE_ADMIN"],
        icon: "calendarDays",
      },
      {
        id: "my-allocations",
        label: "My Allocations",
        roles: ["ROLE_EMPLOYEE", "ROLE_AM", "ROLE_MANAGER", "ROLE_DM", "ROLE_HR", "ROLE_ADMIN"],
        icon: "layoutGrid",
      },
      {
        id: "my-assets",
        label: "My Assets",
        roles: [
          "ROLE_EMPLOYEE",
          "ROLE_AM",
          "ROLE_MANAGER",
          "ROLE_DM",
          "ROLE_OFFICE_ADMIN",
          "ROLE_HR",
          "ROLE_ADMIN",
        ],
        icon: "layoutGrid",
      },
      {
        id: "expenses",
        label: "Expenses",
        roles: ENGAGE_ROLES,
        icon: "layoutGrid",
      },
      {
        id: "annual-calendar",
        label: "Annual Calendar",
        roles: [
          "ROLE_EMPLOYEE",
          "ROLE_MANAGER",
          "ROLE_DM",
          "ROLE_HR",
          "ROLE_ADMIN",
          "ROLE_FINANCE",
          "ROLE_AM",
        ],
        icon: "calendarDays",
      },
      {
        id: "policies",
        label: "Company Policies",
        roles: [
          "ROLE_EMPLOYEE",
          "ROLE_MANAGER",
          "ROLE_DM",
          "ROLE_HR",
          "ROLE_ADMIN",
          "ROLE_FINANCE",
          "ROLE_AM",
        ],
        icon: "shield",
      },
      {
        id: "exit-interview",
        label: "Exit Survey",
        roles: ["ROLE_EMPLOYEE"],
        icon: "fileText",
      },
    ],
  },
  // Announcements, Events and Forms are all "things sent to people", so they share one group
  // instead of three top-level rows. Child ids stay the same, so routes and notifications are unchanged.
  {
    kind: "group",
    id: "engage",
    label: "Engage",
    icon: "megaphone",
    children: [
      { id: "announcements", label: "Announcements", roles: ENGAGE_ROLES, icon: "megaphone" },
      { id: "events", label: "Events", roles: ENGAGE_ROLES, icon: "ticket" },
      { id: "forms", label: "Forms", roles: ENGAGE_ROLES, icon: "clipboardList" },
    ],
  },
  { kind: "link", id: "resumes", label: "Resumes", roles: ["ROLE_AM"], icon: "fileText" },
  // Background verification stays removed from the sidebar per the user's
  // earlier request (still reachable by direct URL — background-verification
  // /page.tsx shows a Coming Soon panel). Learning & Development was restored
  // 2026-09-11: it already has a full backend + frontend (trainings, sessions,
  // trainers, materials, attendance, assessments/scores, analytics,
  // self-enrollment) — it just needed to be linked again.
  {
    kind: "expandable",
    id: "learning",
    label: "Learning & Development",
    roles: ["ROLE_EMPLOYEE", "ROLE_AM", "ROLE_MANAGER", "ROLE_HR", "ROLE_ADMIN"],
    icon: "graduationCap",
    children: [],
  },
  {
    kind: "expandable",
    id: "reports",
    label: "Reports",
    roles: ["ROLE_HR", "ROLE_ADMIN"],
    icon: "barChart",
    children: [
      { id: "reports-workforce", label: "Workforce Overview" },
      { id: "reports-section-2", label: "Utilization vs Effort" },
      { id: "reports-bench", label: "Bench", roles: ["ROLE_HR"] },
      { id: "reports-section-3", label: "Attrition & Retention" },
      { id: "reports-section-4", label: "Skill & Capacity Report" },
      { id: "reports-section-6", label: "Compliance & Risk Support Report" },
      { id: "reports-section-7", label: "BGV Report Dashboard" },
      { id: "reports-heatmap", label: "Utilization Heatmap" },
      { id: "reports-lop", label: "LOP Report" },
      { id: "reports-leave-year", label: "Yearly Leave Report", roles: ["ROLE_HR", "ROLE_ADMIN"] },
    ],
  },
  { kind: "link", id: "masters", label: "Data management", roles: ["ROLE_HR", "ROLE_ADMIN"], icon: "layoutGrid" },
  { kind: "link", id: "uploads", label: "Bulk imports", roles: ["ROLE_HR", "ROLE_ADMIN"], icon: "upload" },
  {
    kind: "link",
    id: "assets",
    label: "Asset Tracking",
    roles: [...ASSET_ADMIN_ROLES],
    icon: "layoutGrid",
  },
  {
    kind: "link",
    id: "meeting-rooms",
    label: "Meeting Rooms",
    // Everyone books; Office Admin/HR/Admin additionally get the "Manage
    // Rooms" tab inside the page itself (not a role gate on the nav item).
    roles: [
      "ROLE_EMPLOYEE",
      "ROLE_AM",
      "ROLE_MANAGER",
      "ROLE_DM",
      "ROLE_OFFICE_ADMIN",
      "ROLE_HR",
      "ROLE_ADMIN",
      "ROLE_FINANCE",
    ],
    icon: "calendarCheck",
  },
  { kind: "link", id: "apps", label: "Apps", roles: ["ROLE_ADMIN"], icon: "code" },
  // Everyone signed in may read the portal (Help & Guide links to it); the menu shows it to those who manage keys.
  { kind: "link", id: "developers", label: "Developer Portal", roles: ["ROLE_ADMIN"], icon: "code" },
  // Rarely-needed destinations live together so the main menu stays short. Ids/routes are unchanged.
  {
    kind: "group",
    id: "more",
    label: "More",
    icon: "more",
    children: [
      { id: "referral", label: "Referral", roles: MORE_ROLES_NO_OFFICE_ADMIN, icon: "referral" },
      // Everyone can report and follow their own; HR/Admin triage everyone's inside the page.
      { id: "bug-reports", label: "Bug Reports", roles: ENGAGE_ROLES, icon: "bug" },
      { id: "guide", label: "Help & Guide", roles: MORE_ROLES_NO_OFFICE_ADMIN, icon: "bookUser" },
    ],
  },
  ...(PULSE_ENABLED
    ? [
  {
    kind: "link" as const,
    id: "pulse",
    label: "Pulse",
    // Native now (self-review for everyone, team reviews for managers, KPI
    // definitions + submission portal + approval for HR/Admin) — no longer sends people out to
    // the external RT portal. See PULSE_EXTERNAL_URL if that ever needs
    // restoring for a specific rollout.
    roles: ["ROLE_EMPLOYEE", "ROLE_AM", "ROLE_MANAGER", "ROLE_DM", "ROLE_HR", "ROLE_ADMIN"],
    icon: "trendingUp" as const,
  },
      ]
    : []),
];

function childVisible(
  child: NavChild,
  userRoles: string[],
  options: { hasHrAccess: boolean; showExitSurveyNav?: boolean; showSpaces?: boolean }
): boolean {
  if (child.id === "employee" && !options.hasHrAccess) return false;
  if (child.id === "exit-interview" && !options.showExitSurveyNav) return false;
  if (child.id === "spaces" && !options.showSpaces) return false;
  return child.roles.length === 0 ? true : child.roles.some((r) => userRoles.includes(r));
}

export function filterVisibleNavigation(
  items: NavItem[],
  userRoles: string[],
  options: {
    hasHrAccess: boolean;
    hasAccountManagerAccess?: boolean;
    showExitSurveyNav?: boolean;
    /** The server says whether project spaces are on for this person. */
    showSpaces?: boolean;
    /** Employee is still on the pre-active onboarding flow — hide every nav
     * destination since none of them (Help & Guide, Referral, Reports, etc.)
     * are relevant or even reachable until onboarding is complete. */
    requiresSelfOnboarding?: boolean;
  }
): NavItem[] {
  if (options.requiresSelfOnboarding) return [];
  const result: NavItem[] = [];
  for (const item of items) {
    if (item.kind === "group") {
      // The Employee module (onboarding, directory, HR/manager team views) is an
      // HR/admin/manager surface — never show it to plain employees or non-staff roles.
      // ROLE_AM belongs here too: an Account Manager runs the manager portal for
      // their projects, and without it this group was dropped wholesale, taking
      // the team Time Logs entry with it even though that entry lists ROLE_AM.
      // Membership of the group only makes the *group* visible; each child is
      // still filtered on its own roles, so HR-only children (Onboarding,
      // Directory) stay hidden from managers.
      if (
        item.id === "employee" &&
        !["ROLE_HR", "ROLE_ADMIN", "ROLE_MANAGER", "ROLE_DM", "ROLE_AM"].some((role) =>
          userRoles.includes(role)
        )
      ) {
        continue;
      }
      const children = item.children.filter((child) => childVisible(child, userRoles, options));
      if (children.length) result.push({ ...item, children });
      continue;
    }

    if (item.kind === "link" || item.kind === "expandable") {
      if (item.id === "employee" && !options.hasHrAccess) continue;
      if (item.roles.length === 0 ? false : !item.roles.some((r) => userRoles.includes(r))) continue;
      if (item.kind === "expandable") {
        const children = item.children.filter(
          (child) =>
            !child.roles?.length || child.roles.some((role) => userRoles.includes(role))
        );
        result.push({ ...item, children });
      } else {
        result.push(item);
      }
    }
  }
  return result;
}

export function getDashboardSectionLabel(sectionId: string): string | undefined {
  for (const item of dashboardNavigation) {
    if (item.kind === "group") {
      const hit = item.children.find((child) => child.id === sectionId);
      if (hit) return hit.label;
      continue;
    }
    if (item.kind === "link" && item.id === sectionId) {
      return item.label;
    }
    if (item.kind === "expandable") {
      if (item.id === sectionId) return item.label;
      const hit = item.children.find((child) => child.id === sectionId);
      if (hit) return hit.label;
    }
  }
  return undefined;
}

/** Map nav id to sidebar group id for accordion auto-expand. */
export function navGroupForSection(sectionId: string): "employee" | "projects" | "personal" | "engage" | "more" | null {
  for (const item of dashboardNavigation) {
    if (item.kind !== "group") continue;
    if (item.children.some((child) => child.id === sectionId)) return item.id;
  }
  return null;
}

/** Expandable sections that participate in the accordion (groups + reports + learning). */
export type AccordionSectionId = "employee" | "projects" | "personal" | "engage" | "more" | "reports" | "learning";

export function accordionSectionForPathname(pathname: string, activeSection: string): AccordionSectionId | null {
  const group = navGroupForSection(activeSection);
  if (group) return group;
  if (activeSection.startsWith("reports-")) return "reports";
  if (pathname.startsWith("/dashboard/learning-development")) return "learning";
  return null;
}

const PAGE_TITLE_OVERRIDES: Record<string, string> = {
  profile: "Profile",
  settings: "Settings",
  overview: "Overview",
  "employee-directory": "Employee Directory",
  "skills-matrix": "Skills Matrix",
  employee: "Onboarding",
  offboarding: "Offboarding",
  timelog: "Time Logs",
  leave: "Leave Request",
  "my-allocations": "My Allocations",
  "leave-team": "Leave Requests",
  "exit-interview": "Exit Survey",
  guide: "Help & Guide",
  announcements: "Announcements",
  events: "Events",
  forms: "Forms",
  "bug-reports": "Bug Reports",
  referral: "Referral",
};

function groupChildPageTitle(groupLabel: string, childLabel: string): string {
  const child = childLabel.toLowerCase();
  const group = groupLabel.toLowerCase();
  const groupSingular = group.replace(/s$/, "");
  // Skip the group prefix when the child already conveys the group context,
  // matching both plural ("Projects") and singular ("Project Allocation") forms.
  if (child.startsWith(group) || child.startsWith(groupSingular)) {
    return toTitleCase(childLabel);
  }
  return `${groupLabel} ${toTitleCase(childLabel)}`;
}

/** Page header title for the active dashboard section. */
export function dashboardPageTitle(sectionId: string): string {
  if (PAGE_TITLE_OVERRIDES[sectionId]) {
    return PAGE_TITLE_OVERRIDES[sectionId];
  }

  for (const item of dashboardNavigation) {
    if (item.kind === "group") {
      const child = item.children.find((c) => c.id === sectionId);
      if (child) return groupChildPageTitle(item.label, child.label);
    }
    if (item.kind === "link" && item.id === sectionId) {
      return item.label;
    }
    if (item.kind === "expandable") {
      if (item.id === sectionId) return item.label;
      const child = item.children.find((c) => c.id === sectionId);
      if (child) return child.label;
    }
  }

  return toTitleCase(sectionId.replace(/-/g, " "));
}
