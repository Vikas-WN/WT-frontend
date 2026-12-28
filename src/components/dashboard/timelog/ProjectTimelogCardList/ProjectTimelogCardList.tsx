"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { ChevronRight } from "lucide-react";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { LINK_CLASS } from "@/components/dashboard/ui/uiLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { PROJECT_TIMELOG_COPY as COPY } from "@/constants/projectTimelogs";
import type { ProjectTimelogProject, ProjectWeekEmployeeTotal } from "@/hooks/timelog/useProjectTimelogs.types";
import { cn } from "@/lib/utils";
import type { ProjectTimelogCardListProps } from "./ProjectTimelogCardList.types";

function employeeTotal(totals: Record<string, ProjectWeekEmployeeTotal[]>, projectCode: string, email: string): string {
  const code = projectCode.trim().toUpperCase();
  const list = totals[projectCode] ?? totals[code] ?? Object.entries(totals).find(([key]) => key.trim().toUpperCase() === code)?.[1];
  const total = list?.find((e) => e.email.trim().toLowerCase() === email.trim().toLowerCase())?.week_total ?? 0;
  if (total <= 0) return "0";
  return total % 1 === 0 ? String(total) : total.toFixed(2);
}

function ProjectPeople({ project, weekTotals, loading, onSelect }: { project: ProjectTimelogProject; weekTotals: Record<string, ProjectWeekEmployeeTotal[]>; loading: boolean; onSelect: (email: string) => void }) {
  if (!project.employees.length) return <p className="px-4 py-3 pl-10 text-sm text-wt-text-muted">{COPY.noPeople}</p>;
  return (
    <ul className="divide-y divide-wt-border">
      {project.employees.map((emp) => (
        <li key={emp.email} className="flex min-h-10 items-center justify-between gap-3 py-1 pr-4 pl-10 text-sm">
          <WithFace name={emp.name} who={personKey({ email: emp.email })} size="xs"><button type="button" className={cn(LINK_CLASS, "min-h-6 max-w-full cursor-pointer truncate text-left")} onClick={() => onSelect(emp.email)}>{emp.name}</button></WithFace>
          {loading ? <Skeleton className="h-4 w-20" /> : <span className="shrink-0 text-wt-text-muted tabular-nums">{COPY.approvedHours(employeeTotal(weekTotals, project.project_code, emp.email))}</span>}
        </li>
      ))}
    </ul>
  );
}

/** The projects with their people below them. A project opens in place; a person opens their entries. */
export function ProjectTimelogCardList({ projects, weekTotals, weekTotalsLoading, expandedProject, onToggleProject, onSelectEmployee }: ProjectTimelogCardListProps) {
  if (!projects.length) return <EmptyState title={COPY.noProjects} description={COPY.noProjectsHint} />;
  return (
    <ul className="wt-flush divide-y divide-wt-border">
      {projects.map((project) => {
        const isExpanded = expandedProject === project.project_code;
        return (
          <li key={project.project_code}>
            <button
              type="button"
              aria-expanded={isExpanded}
              onClick={() => onToggleProject(project.project_code)}
              className="flex min-h-11 w-full cursor-pointer items-center gap-2 px-4 py-2 text-left outline-none transition-colors hover:bg-wt-surface-2 focus-visible:ring-2 focus-visible:ring-wt-brand focus-visible:ring-inset"
            >
              <ChevronRight className={cn("size-4 shrink-0 text-wt-text-muted transition-transform duration-[var(--wt-duration)]", isExpanded && "rotate-90")} aria-hidden />
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-wt-text">{project.project_name}</span>
              <span className="shrink-0 text-xs text-wt-text-muted">{COPY.members(project.employees.length)}</span>
            </button>
            {isExpanded ? <div className="border-t border-wt-border bg-wt-surface-2"><ProjectPeople project={project} weekTotals={weekTotals} loading={weekTotalsLoading} onSelect={onSelectEmployee} /></div> : null}
          </li>
        );
      })}
    </ul>
  );
}
