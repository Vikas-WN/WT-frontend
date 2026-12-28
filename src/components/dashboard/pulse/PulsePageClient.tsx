"use client";

import { useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { PulseShell, type PulseNavItem } from "@/components/dashboard/pulse/shared/PulseShell";
import { KpiReportsPanel } from "@/components/dashboard/pulse/KpiReportsPanel";
import { InsightsPanel } from "@/components/dashboard/pulse/insights/InsightsPanel";
import { AdminGlance, AdminHeaderActions, useAdminGlance } from "@/components/dashboard/pulse/admin/AdminGlance";
import { ApprovalWorkspace } from "@/components/dashboard/pulse/admin/ApprovalWorkspace";
import { PastWindowsReminder } from "@/components/dashboard/pulse/admin/PastWindowsReminder";
import { PulseSetupPanel } from "@/components/dashboard/pulse/admin/PulseSetupPanel";
import { PulseOverview } from "@/components/dashboard/pulse/admin/PulseOverview";
import { EmployeeMonthlyReviewPanel } from "@/components/dashboard/pulse/employee/EmployeeMonthlyReviewPanel";
import { MyKpiSummaryPanel } from "@/components/dashboard/pulse/employee/MyKpiSummaryPanel";
import { ManagerTeamReviewPanel } from "@/components/dashboard/pulse/manager/ManagerTeamReviewPanel";
import { useAuth } from "@/context/AuthContext";
import { normalizeRoles } from "@/utils/roles";

/** Pulse: everyone's monthly KPI self-review, in one place — employees and
 *  managers fill theirs in, managers review their team's, HR/Admin defines
 *  KPIs, runs the submission window, and gives final approval. */
export function PulsePageClient() {
  const { user } = useAuth();
  const roles = useMemo(() => normalizeRoles(user?.roles ?? []), [user?.roles]);
  const isHrOrAdmin = roles.includes("ROLE_HR") || roles.includes("ROLE_ADMIN");
  // Project, Delivery and Account Managers all review the submissions routed to them.
  const isManager = roles.includes("ROLE_MANAGER") || roles.includes("ROLE_DM") || roles.includes("ROLE_AM");

  if (isHrOrAdmin) return <PulseAdminPageClient />;
  if (isManager) return <PulseManagerPageClient />;
  return <PulseEmployeePageClient />;
}

type TabItem<T extends string> = PulseNavItem<T>;

/** `?tab=` targets used by links into Pulse (notifications). They're
 *  role-neutral — each role's page maps them onto its own tab, since the
 *  same step lives under a different tab per role. */
export type PulseTabLink = "team-reviews" | "my-review" | "submissions";

function resolveTab<T extends string>(
  raw: string | null,
  items: readonly TabItem<T>[],
  links: Partial<Record<string, T>>
): T | null {
  if (!raw) return null;
  const linked = links[raw];
  if (linked) return linked;
  return items.some((item) => item.value === raw) ? (raw as T) : null;
}

/** Shared shell for every role's Pulse view: header + tabs + active panel.
 *  The active tab is mirrored in `?tab=` so links can open a specific one. */
function PulseTabsPage<T extends string>({
  description,
  items,
  links,
  initial,
  render,
  header,
}: {
  /** Live header content that depends on the open tab (HR/Admin's figures). */
  header?: (tab: T, open: (tab: T) => void) => { actions?: ReactNode; summary?: ReactNode };
  description: string;
  items: readonly TabItem<T>[];
  links: Partial<Record<string, T>>;
  initial: T;
  render: (tab: T, open: (tab: T) => void) => ReactNode;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  // The URL wins: following a notification link while already on Pulse only
  // changes the query string (no remount), and tab clicks write it too.
  const requested = resolveTab(searchParams.get("tab"), items, links);
  const [chosen, setChosen] = useState<T>(initial);
  const tab = requested ?? chosen;

  const changeTab = (value: T) => {
    setChosen(value);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", value);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };
  return (
    <DashboardPageShell className="wt-detail-page">
      <PulseShell description={description} items={items} value={tab} onChange={changeTab} {...header?.(tab, changeTab)}>
        {render(tab, changeTab)}
      </PulseShell>
    </DashboardPageShell>
  );
}

type EmployeeTab = "review" | "history";

const EMPLOYEE_TABS: readonly TabItem<EmployeeTab>[] = [
  { value: "review", label: "My review" },
  { value: "history", label: "My KPI summary" },
];
const EMPLOYEE_LINKS: Partial<Record<PulseTabLink, EmployeeTab>> = { "my-review": "review" };

function PulseEmployeePageClient() {
  return (
    <PulseTabsPage<EmployeeTab>
      description="Write your monthly self-review while its window is open, and look back at past months."
      initial="review"
      items={EMPLOYEE_TABS}
      links={EMPLOYEE_LINKS}
      render={(tab) => (tab === "review" ? <EmployeeMonthlyReviewPanel /> : <MyKpiSummaryPanel />)}
    />
  );
}

type ManagerTab = "team" | "review" | "history";

const MANAGER_TABS: readonly TabItem<ManagerTab>[] = [
  { value: "team", label: "Team reviews" },
  { value: "review", label: "My review" },
  { value: "history", label: "My KPI summary" },
];
const MANAGER_LINKS: Partial<Record<PulseTabLink, ManagerTab>> = {
  "team-reviews": "team",
  "my-review": "review",
};

function PulseManagerPageClient() {
  return (
    <PulseTabsPage<ManagerTab>
      description="Review your team's month, and write your own while its window is open."
      initial="team"
      items={MANAGER_TABS}
      links={MANAGER_LINKS}
      render={(tab) =>
        tab === "team" ? (
          <ManagerTeamReviewPanel />
        ) : tab === "review" ? (
          <EmployeeMonthlyReviewPanel />
        ) : (
          <MyKpiSummaryPanel />
        )
      }
    />
  );
}

type AdminTab = "overview" | "submissions" | "insights" | "reports" | "manager-reviews" | "my-review" | "setup";

const ADMIN_TABS: readonly TabItem<AdminTab>[] = [
  { value: "overview", label: "Overview" },
  { value: "submissions", label: "Approvals" },
  { value: "insights", label: "Insights" },
  { value: "reports", label: "Reports" },
  // HR/Admin can act as reviewer for anyone — this is how submissions
  // from employees with no manager on record get their manager step.
  { value: "manager-reviews", label: "Manager reviews" },
  { value: "my-review", label: "My review" },
  { value: "setup", label: "Setup" },
];
// Older links (`?tab=kpis`, `?tab=portal`, …) open the matching Setup section.
const ADMIN_LINKS: Partial<Record<string, AdminTab>> = {
  "team-reviews": "manager-reviews",
  kpis: "setup",
  values: "setup",
  certifications: "setup",
  portal: "setup",
  scoring: "setup",
};

function PulseAdminPageClient() {
  const searchParams = useSearchParams();
  const view = searchParams.get("tab") ?? "overview";
  const glance = useAdminGlance(view);
  const items = useMemo(
    () => ADMIN_TABS.map((item) => (item.value === "submissions" ? { ...item, badge: glance.glance?.awaiting } : item)),
    [glance.glance?.awaiting]
  );
  return (
    <PulseTabsPage<AdminTab>
      description="Monthly reviews: who still has to act, what waits for your approval, and how the cycle is going."
      initial="overview"
      items={items}
      links={ADMIN_LINKS}
      header={(tab, open) => ({
        // Setup and Approvals have their own main action.
        actions: tab === "setup" || tab === "submissions" ? null : <AdminHeaderActions state={glance} onOpen={open} />,
        summary: (
          <>
            <PastWindowsReminder />
            {tab === "overview" ? <AdminGlance state={glance} onOpen={open} /> : null}
          </>
        ),
      })}
      render={(tab, open) =>
        tab === "overview" ? (
          <PulseOverview onOpenTab={open} />
        ) : tab === "submissions" ? (
          <ApprovalWorkspace />
        ) : tab === "insights" ? (
          <InsightsPanel />
        ) : tab === "reports" ? (
          <KpiReportsPanel />
        ) : tab === "manager-reviews" ? (
          <ManagerTeamReviewPanel />
        ) : tab === "my-review" ? (
          <EmployeeMonthlyReviewPanel />
        ) : (
          <PulseSetupPanel />
        )
      }
    />
  );
}
