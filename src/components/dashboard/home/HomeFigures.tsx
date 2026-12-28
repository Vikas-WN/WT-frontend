"use client";

import { SummaryStrip, type SummaryItem } from "@/components/dashboard/ui/SummaryStrip";
import { HOME_FIGURES_COPY as COPY, hoursFigure } from "@/constants/homeInsights";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { HomeData } from "@/hooks/dashboard/useHomeData";
import { useHomeLeaveSummary } from "@/hooks/dashboard/useHomeLeaveSummary";
import { daysUntil } from "@/utils/holidayWhen";
import { formatBalanceDays } from "@/utils/leaveRequestDisplay";

function inDays(days: number): string {
  if (days === 0) return COPY.today;
  return days === 1 ? COPY.tomorrow : COPY.inDays(days);
}

function leaveHint({ balanceStatus, view, yearSummary }: ReturnType<typeof useHomeLeaveSummary>): string | undefined {
  if (balanceStatus !== "ready" || view.state === "none") return undefined;
  if (view.state === "unset") return COPY.leaveUnset;
  return yearSummary ? COPY.leaveUsed(formatBalanceDays(view.total).amount, formatBalanceDays(view.used).amount) : COPY.leaveHint;
}

/** The day in one line of figures. Each opens the page behind it; one that didn't load shows a dash. */
export function HomeFigures({ data, today }: { data: HomeData; today: Date }) {
  const { roles, approvals, whosOut, daysOff: holidays, projects, week } = data;
  const leave = useHomeLeaveSummary();
  const totals = week.data?.current.totals;
  const holiday = holidays.next;
  const percent = projects.projects.reduce((sum, project) => sum + project.percent, 0);
  const projectsHint = percent > 0 ? COPY.allocated(percent) : projects.projects.length ? COPY.moreProjects(projects.projects[0].name, projects.projects.length - 1) : COPY.noProject;

  const items: SummaryItem[] = [];
  if (roles.isApprover) {
    items.push({ id: "approvals", label: COPY.approvals, value: approvals.count ?? COPY.unknown, hint: approvals.count === null ? undefined : COPY.approvalsHint(approvals.count), loading: approvals.status === "loading", href: DASHBOARD_ROUTES["leave-team"] });
    items.push({ id: "out", label: COPY.out, value: whosOut.isSuccess ? whosOut.days[0].people.length : COPY.unknown, hint: COPY.outHint, loading: whosOut.isPending, href: DASHBOARD_ROUTES["whos-out"] });
  }
  items.push(
    { id: "week", label: COPY.week, value: totals ? hoursFigure(totals.submitted) : COPY.unknown, hint: totals ? (totals.usual > 0 ? COPY.weekOf(totals.usual) : COPY.weekOff) : undefined, loading: week.isPending, href: DASHBOARD_ROUTES.timelog },
    { id: "leave", label: COPY.leave, value: leave.balanceStatus === "ready" && leave.view.state === "ready" ? formatBalanceDays(leave.view.left).amount : COPY.unknown, hint: leaveHint(leave), loading: leave.balanceStatus === "loading", href: `${DASHBOARD_ROUTES.leave}?tab=my` },
    { id: "holiday", label: COPY.holiday, value: holiday ? inDays(daysUntil(holiday.date, today)) : COPY.unknown, hint: holiday?.name ?? (holidays.isPending ? undefined : COPY.noHoliday), loading: holidays.isPending, href: DASHBOARD_ROUTES["annual-calendar"] },
    { id: "projects", label: COPY.projects, value: projects.isSuccess ? projects.projects.length : COPY.unknown, hint: projects.isSuccess ? projectsHint : undefined, loading: projects.isPending, href: DASHBOARD_ROUTES["my-allocations"] }
  );
  return <SummaryStrip label={COPY.label} items={items} />;
}
