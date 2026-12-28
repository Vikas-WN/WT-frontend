import { MY_ALLOCATIONS_COPY as COPY } from "@/constants/myAllocations";
import type { MyAllocationProject } from "@/hooks/allocation/useMyAllocationsDetail";

/** "50%" as 50; null when there is no figure. */
export function percentOf(raw: string | null | undefined): number | null {
  const n = parseFloat(String(raw ?? "").replace("%", ""));
  return Number.isFinite(n) ? n : null;
}

/** The API writes "—" for a missing value. */
export const known = (value: string | null | undefined): string => (value && value !== "—" ? value : "");

function isBillable(project: MyAllocationProject): boolean {
  const status = project.myAllocation?.billingStatus ?? "";
  return /billed|billable/i.test(status) && !/non[-\s]?billable/i.test(status);
}

/** The facts above the projects. Share and billing are left out for people who may not see them. */
export function myAllocationFacts(projects: readonly MyAllocationProject[], hideOperationalDetails: boolean): { label: string; value: string }[] {
  const total = projects.reduce((sum, p) => sum + (percentOf(p.myAllocation?.allocatedPercent) ?? 0), 0);
  return [
    { label: COPY.activeProjects(projects.length), value: String(projects.length) },
    ...(hideOperationalDetails ? [] : [{ label: COPY.total, value: `${Math.round(total)}%` }, { label: COPY.billable, value: String(projects.filter(isBillable).length) }]),
    { label: COPY.managing, value: String(projects.filter((p) => p.capacity !== "team_member").length) },
  ];
}

/**
 * Who works on a project is open to everyone; how much of their time and until when is not. Only the project's manager
 * and HR see that, and never someone who may not see such figures at all.
 */
export function canSeeTeamFigures(capacity: MyAllocationProject["capacity"], isHr: boolean, hideOperationalDetails: boolean): boolean {
  return !hideOperationalDetails && (isHr || capacity !== "team_member");
}
