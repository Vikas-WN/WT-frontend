"use client";

import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { useEffect, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { ApprovalRemarkModal } from "@/components/dashboard/timelog/ApprovalRemarkModal/ApprovalRemarkModal";
import { ProjectTimelogCardList } from "@/components/dashboard/timelog/ProjectTimelogCardList/ProjectTimelogCardList";
import { ReviewActions } from "@/components/dashboard/timelog/ReviewActions";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { PROJECT_TIMELOG_COPY as COPY } from "@/constants/projectTimelogs";
import { useProjectTimelogReview } from "@/hooks/timelog/useProjectTimelogReview";
import { useProjectTimelogs } from "@/hooks/timelog/useProjectTimelogs";
import { useClientPagination } from "@/hooks/useClientPagination";
import { toIsoDateKey } from "@/utils/timelog/weekDates";
import { EmployeeEntries } from "./EmployeeEntries";
import { PendingApprovals } from "./PendingApprovals";
import type { ProjectTimelogPanelProps } from "./ProjectTimelogPanel.types";
import { WeekSwitcher } from "./WeekSwitcher";

const PAGE_SIZE = 10;

/** Team time by project: what waits for a decision, the projects, and one person's week when opened. */
export function ProjectTimelogPanel({ enabled }: ProjectTimelogPanelProps) {
  const queryClient = useQueryClient();
  const team = useProjectTimelogs(enabled);
  const { projects, pendingApprovals, expandedProject, focusProject, selectedEmployee, fromDate, toDate, employeeEntries, toggleProject, selectEmployee } = team;
  const review = useProjectTimelogReview(team);
  // The accordion project, or the project a notification deep-linked to. The table and the approvals share this scope.
  const scope = expandedProject ?? focusProject;

  const personName = useMemo(() => {
    const email = selectedEmployee?.trim().toLowerCase();
    const person = projects.flatMap((project) => project.employees).find((emp) => emp.email.trim().toLowerCase() === email && emp.name?.trim());
    return person?.name.trim() ?? selectedEmployee ?? "";
  }, [projects, selectedEmployee]);
  const entries = useMemo(() => {
    const code = scope?.trim().toUpperCase();
    return code ? employeeEntries.filter((entry) => entry.project_code.trim().toUpperCase() === code) : employeeEntries;
  }, [employeeEntries, scope]);

  const projectPages = useClientPagination(projects, { pageSize: PAGE_SIZE, resetKeys: [fromDate, toDate] });
  const pendingPages = useClientPagination(pendingApprovals, { pageSize: PAGE_SIZE, resetKeys: [fromDate, toDate, pendingApprovals.length] });
  const entryPages = useClientPagination(entries, { pageSize: PAGE_SIZE, resetKeys: [selectedEmployee, fromDate, toDate, expandedProject, focusProject] });

  // Side effect: a project that is no longer on the visible page closes, so the scope is never one you cannot see.
  useEffect(() => {
    if (expandedProject && !projectPages.pageItems.some((project) => project.project_code === expandedProject)) toggleProject(expandedProject);
  }, [expandedProject, projectPages.pageItems, toggleProject]);

  const back = () => {
    selectEmployee(null);
    void queryClient.refetchQueries({ queryKey: ["project-timelogs-approved-totals"] });
  };
  const week = (
    <WeekSwitcher fromDate={fromDate} toDate={toDate} onChange={(from, to) => { team.setFromDate(from); team.setToDate(to); }} />
  );
  const failed = <EmptyState title={COPY.loadFailed} description={COPY.loadFailedHint} action={<Button variant="outline" onClick={team.reload}>{COPY.retry}</Button>} />;
  const loading = <div role="status" aria-label={COPY.loading}><TableRowsSkeleton rows={5} columns={4} /></div>;
  const decide = { projects, busy: review.actionLoading, onApprove: review.handleApproveEntry, onReject: (entryId: number) => review.setRejectAction({ entryId }) };

  return (
    <>
      {selectedEmployee ? (
        <section className="wt-list-workspace" aria-label={personName}>
          <div className="wt-list-heading">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <Button variant="ghost" size="sm" type="button" onClick={back}><ArrowLeft className="size-4" aria-hidden />{COPY.back}</Button>
              <PersonFace name={personName} who={personKey({ email: selectedEmployee })} />
              <h2 className="min-w-0 truncate text-base font-semibold text-wt-text">{personName}</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">{week}<RefreshIconButton onClick={team.reload} loading={team.employeeWeekLoading} /></div>
          </div>
          {team.employeeWeekLoading && !entries.length ? loading : team.employeeWeekError ? failed : !entries.length ? (
            <EmptyState title={COPY.noEntries} description={COPY.noEntriesHint} />
          ) : (
            <>
              <div className="border-b border-wt-border px-4 pb-3">
                <ReviewActions key={[selectedEmployee, fromDate, expandedProject].join(":")} entries={entries} weekly range={{ start: toIsoDateKey(fromDate), end: toIsoDateKey(toDate) }} projectCode={scope || undefined} />
              </div>
              <EmployeeEntries name={personName} pagination={entryPages} {...decide} />
            </>
          )}
        </section>
      ) : (
        <>
          {pendingApprovals.length ? <PendingApprovals total={pendingApprovals.length} pagination={pendingPages} {...decide} /> : null}
          <section className="wt-list-workspace" aria-label={COPY.title}>
            <div className="wt-list-heading">
              <h2 className="text-base font-semibold text-wt-text">{COPY.title}</h2>
              <div className="flex flex-wrap items-center gap-2">{week}<RefreshIconButton onClick={team.reload} loading={team.projectsLoading || team.weekTotalsLoading} /></div>
            </div>
            {team.projectsLoading && !projects.length ? loading : team.projectsError ? failed : (
              <ProjectTimelogCardList projects={projectPages.pageItems} weekTotals={team.weekTotals} weekTotalsLoading={team.weekTotalsLoading} expandedProject={expandedProject} onToggleProject={toggleProject} onSelectEmployee={selectEmployee} />
            )}
            {projectPages.showPagination ? (
              <ListPagination page={projectPages.page} totalPages={projectPages.totalPages} totalItems={projectPages.totalItems} rangeStart={projectPages.rangeStart} rangeEnd={projectPages.rangeEnd} pageSize={projectPages.pageSize} onPageChange={projectPages.setPage} onPageSizeChange={projectPages.setPageSize} />
            ) : null}
          </section>
        </>
      )}
      <ApprovalRemarkModal
        open={review.rejectAction !== null}
        title={COPY.rejectTitle}
        actionLabel={COPY.reject}
        actionVariant="destructive"
        loading={review.actionLoading}
        onConfirm={(remark) => void review.handleRejectConfirm(remark)}
        onCancel={() => { if (!review.actionLoading) review.setRejectAction(null); }}
      />
    </>
  );
}
