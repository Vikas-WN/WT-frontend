"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { WtLoaderCentered } from "@/components/dashboard/ui/WtLoader";
import { ScrollableTable } from "@/components/dashboard/ui/ScrollableTable";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  WT_STICKY_TABLE_HEAD_CLASS,
  WtTable,
} from "@/components/dashboard/ui/wtTable";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { ReviewActions } from "../ReviewActions";
import { reviewWeek } from "@/utils/timelog/teamCalendar";
import { inputValueToApiDate } from "@/utils/apiDate";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { ProjectTimelogCardList } from "@/components/dashboard/timelog/ProjectTimelogCardList/ProjectTimelogCardList";
import { useProjectTimelogs } from "@/hooks/timelog/useProjectTimelogs";
import { useClientPagination } from "@/hooks/useClientPagination";
import { useDashboardAction } from "@/components/dashboard/shared/useDashboardAction";
import { hrmsService } from "@/services/hrms.service";
import { cn } from "@/lib/utils";
import { formatUiStatusLabel } from "@/utils/statusLabel";
import { TASK_CATEGORY_LABELS } from "@/utils/timelog/categories";
import { resolveTimelogProjectLabel } from "@/utils/timelog/projectLabel";
import { useTimelogDecider } from "@/hooks/timelog/useTimelogDecider";
import { ApprovedVersion } from "../ApprovedVersion";
import { toIsoDateKey } from "@/utils/timelog/weekDates";
import { timelogStatusBadgeClass } from "@/utils/timelog/statusTone";
import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import type { ProjectWeekEmployeeTotal } from "@/hooks/timelog/useProjectTimelogs.types";
import type { ProjectTimelogPanelProps } from "./ProjectTimelogPanel.types";
import { ApprovalRemarkModal } from "@/components/dashboard/timelog/ApprovalRemarkModal/ApprovalRemarkModal";

const TEAM_TIMELOG_PAGE_SIZE = 10;

type EmployeeDetailCache = {
  mode: "all" | "week";
  entries: DayTimelogEntry[];
  snapshot: null;
};

/** Approve button — same emerald semantics as the status pill, with a dark variant. */
const APPROVE_BUTTON_CLASS =
  "border-emerald-300 px-1.5 py-0.5 text-[10px] text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/40 dark:text-emerald-400 dark:hover:bg-emerald-500/10";

function patchApprovedTotalsForEntry(
  totals: ProjectWeekEmployeeTotal[] | undefined,
  employeeEmail: string,
  entry: DayTimelogEntry,
  newStatus: "APPROVED" | "REJECTED"
): ProjectWeekEmployeeTotal[] | undefined {
  if (!totals) return totals;
  const previousStatus = entry.status.toUpperCase();
  const hours = Number(entry.hours);
  if (!Number.isFinite(hours) || hours <= 0) return totals;

  let delta = 0;
  if (newStatus === "APPROVED" && previousStatus !== "APPROVED") delta = hours;
  if (newStatus === "REJECTED" && previousStatus === "APPROVED") delta = -hours;
  if (delta === 0) return totals;

  const email = employeeEmail.trim().toLowerCase();
  return totals.map((row) =>
    row.email.trim().toLowerCase() === email
      ? { ...row, week_total: Math.max(0, row.week_total + delta) }
      : row
  );
}

function patchEntriesStatus(
  entries: DayTimelogEntry[],
  entryIds: number[],
  status: "APPROVED" | "REJECTED",
  remark: string
): DayTimelogEntry[] {
  const idSet = new Set(entryIds);
  return entries.map((entry) =>
    idSet.has(entry.id)
      ? {
          ...entry,
          status,
          manager_comment: remark || null,
        }
      : entry
  );
}

function TimelogDateRangeFields({
  fromDate,
  toDate,
  onFromDateChange,
  onToDateChange,
}: {
  fromDate: string;
  toDate: string;
  onFromDateChange: (value: string) => void;
  onToDateChange: (value: string) => void;
}) {
  const start = toIsoDateKey(fromDate);
  const move = (delta: number) => {
    const days = reviewWeek(new Date(start + "T12:00:00"), delta);
    onFromDateChange(inputValueToApiDate(days[0]));
    onToDateChange(inputValueToApiDate(days[6]));
  };
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <Button variant="outline" size="sm" onClick={() => move(-1)}>Previous week</Button>
      <span>{fromDate} – {toDate}</span>
      <Button variant="outline" size="sm" disabled={start >= reviewWeek(new Date())[0]} onClick={() => move(1)}>Next week</Button>
    </div>
  );
}

export function ProjectTimelogPanel({ enabled }: ProjectTimelogPanelProps) {
  const queryClient = useQueryClient();
  const {
    projects,
    pendingApprovals,
    projectsLoading,
    projectsError,
    weekTotals,
    weekTotalsLoading,
    expandedProject,
    focusProject,
    selectedEmployee,
    fromDate,
    toDate,
    employeeEntries,
    employeeWeekLoading,
    employeeWeekError,
    setFromDate,
    setToDate,
    toggleProject,
    selectEmployee,
    reload,
  } = useProjectTimelogs(enabled);

  const selectedEmployeeName = useMemo(() => {
    if (!selectedEmployee) return null;
    const email = selectedEmployee.trim().toLowerCase();
    for (const project of projects){
      const match = project.employees.find(
        (emp) => emp.email.trim().toLowerCase() === email
      );
      if (match?.name?.trim()) return match.name.trim();
    }
    return selectedEmployee;
  }, [projects, selectedEmployee]);

  const { actionLoading, runAction } = useDashboardAction();
  const [rejectAction, setRejectAction] = useState<{ entryId: number } | null>(null);

  // Use the same project scope for the table and approval actions.
  const filteredAllEntries = useMemo(() => {
    // The accordion project, or the project a notification deep-linked to.
    const project = expandedProject ?? focusProject;
    if (!project) return employeeEntries;
    const code = project.trim().toUpperCase();
    return employeeEntries.filter(
      (entry) => entry.project_code.trim().toUpperCase() === code
    );
  }, [employeeEntries, expandedProject, focusProject]);

  const projectsPagination = useClientPagination(projects, {
    pageSize: TEAM_TIMELOG_PAGE_SIZE,
    resetKeys: [fromDate, toDate],
  });
  const pendingPagination = useClientPagination(pendingApprovals, {
    pageSize: TEAM_TIMELOG_PAGE_SIZE,
    resetKeys: [fromDate, toDate, pendingApprovals.length],
  });
  const entriesPagination = useClientPagination(filteredAllEntries, {
    pageSize: TEAM_TIMELOG_PAGE_SIZE,
    resetKeys: [selectedEmployee, fromDate, toDate, expandedProject, focusProject],
  });

  // Keep accordion expansion on the visible page only.
  useEffect(() => {
    if (!expandedProject) return;
    const visible = projectsPagination.pageItems.some(
      (project) => project.project_code === expandedProject
    );
    if (!visible) toggleProject(expandedProject);
  }, [expandedProject, projectsPagination.pageItems, toggleProject]);

  const refreshAfterStatusChange = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ["team-time-calendar"] });
    if (selectedEmployee) {
      await queryClient.refetchQueries({
        queryKey: ["project-timelogs-employee-detail", selectedEmployee],
      });
    }
    await queryClient.refetchQueries({ queryKey: ["project-timelogs-approved-totals"] });
    await queryClient.refetchQueries({ queryKey: ["project-timelogs-projects"] });
  }, [queryClient, selectedEmployee]);

  const handleBackFromEmployee = useCallback(() => {
    selectEmployee(null);
    void queryClient.refetchQueries({ queryKey: ["project-timelogs-approved-totals"] });
  }, [selectEmployee, queryClient]);

  const canDecide = useTimelogDecider();
  const applyTimelogStatus = useCallback(
    async (entryId: number, status: "APPROVED" | "REJECTED", remark = "") => {
      const entry = employeeEntries.find((item) => item.id === entryId);
      const ok = await runAction(
        status === "APPROVED" ? "Approve Time Log" : "Reject Time Log",
        async () => {
          await hrmsService.updateTimelogStatus({
            timelog_id: entryId,
            status,
            manager_comment: remark || undefined,
          });

          queryClient.setQueriesData<EmployeeDetailCache>(
            { queryKey: ["project-timelogs-employee-detail", selectedEmployee] },
            (old) => {
              if (!old) return old;
              return {
                ...old,
                entries: patchEntriesStatus(old.entries, [entryId], status, remark),
              };
            }
          );

          if (entry && expandedProject && selectedEmployee) {
            queryClient.setQueriesData<ProjectWeekEmployeeTotal[]>(
              { queryKey: ["project-timelogs-approved-totals", expandedProject] },
              (old) => {
                const base = old ?? weekTotals[expandedProject] ?? [];
                return (
                  patchApprovedTotalsForEntry(base, selectedEmployee, entry, status) ?? base
                );
              }
            );
          }

          await refreshAfterStatusChange();
        }
      );
      return ok;
    },
    [
      employeeEntries,
      runAction,
      queryClient,
      selectedEmployee,
      expandedProject,
      weekTotals,
      refreshAfterStatusChange,
    ]
  );

  const handleApproveEntry = useCallback(
    (entryId: number) => {
      void applyTimelogStatus(entryId, "APPROVED");
    },
    [applyTimelogStatus]
  );

  const handleRejectConfirm = async (remark: string) => {
    if (!remark.trim()) return;
    const action = rejectAction;
    if (!action) return;
    const ok = await applyTimelogStatus(action.entryId, "REJECTED", remark);
    if (ok) setRejectAction(null);
  };

  if (selectedEmployee) {
    return (
      <>
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-center gap-3 self-start sm:self-center">
              <Button variant="outline" size="sm" type="button" onClick={handleBackFromEmployee}>
                ← Back
              </Button>
              <CardTitle className="text-base">{selectedEmployeeName}</CardTitle>
            </div>
            <div className="flex flex-col items-start gap-2 min-[420px]:flex-row min-[420px]:items-end">
              <TimelogDateRangeFields
                fromDate={fromDate}
                toDate={toDate}
                onFromDateChange={setFromDate}
                onToDateChange={setToDate}
              />
              <RefreshIconButton onClick={() => void reload()} loading={employeeWeekLoading} />
            </div>
          </CardHeader>
          <CardContent className="relative space-y-3">
            {actionLoading ? (
              <div className="absolute inset-0 z-20 flex items-center justify-center rounded-lg bg-wt-surface-1/70">
                <WtLoaderCentered label="" />
              </div>
            ) : null}
            {employeeWeekLoading && !filteredAllEntries.length ? (
              <WtLoaderCentered label="" />
            ) : employeeWeekError ? (
              <p className="text-sm text-rose-400">{employeeWeekError}</p>
            ) : !filteredAllEntries.length ? (
              <p className="py-10 text-center text-sm text-wt-text-muted">No Time Log Entries</p>
            ) : (
              <>
                <ReviewActions key={[selectedEmployee, fromDate, expandedProject].join(":")} entries={filteredAllEntries} weekly range={{ start: toIsoDateKey(fromDate), end: toIsoDateKey(toDate) }} projectCode={(expandedProject ?? focusProject) || undefined} />
                <ScrollableTable maxHeightClass="max-h-[min(60vh,520px)]">
                  <WtTable>
                    <TableHeader className={WT_STICKY_TABLE_HEAD_CLASS}>
                      <TableRow className="hover:bg-transparent">
                        <TableHead>Date</TableHead>
                        <TableHead>Project</TableHead>
                        <TableHead>Task Category</TableHead>
                        <TableHead className="min-w-[180px]">Description</TableHead>
                        <TableHead className="text-center">Hours</TableHead>
                        <TableHead className="text-center">Status</TableHead>
                        <TableHead className="text-center">Approve / Reject</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {entriesPagination.pageItems.map((entry: DayTimelogEntry) => {
                        const isActionable = canDecide(entry);
                        return (
                          <TableRow key={`${entry.id}-${toIsoDateKey(entry.log_date)}`}>
                            <TableCell className="tabular-nums">
                              {formatApiDateDisplay(entry.log_date)}
                            </TableCell>
                            <TableCell>{resolveTimelogProjectLabel(entry, projects)}</TableCell>
                            <TableCell>
                              {TASK_CATEGORY_LABELS[entry.task_category] ?? entry.task_category}
                            </TableCell>
                            <TableCell className="max-w-[240px] whitespace-normal">
                              <span className="line-clamp-3 break-words whitespace-pre-wrap" title={entry.description || undefined}>
                                {entry.description?.trim() || "—"}
                              </span>
                              <ApprovedVersion entry={entry} canDecide={isActionable} />
                            </TableCell>
                            <TableCell className="text-center tabular-nums">{entry.hours}h</TableCell>
                            <TableCell className="text-center">
                              <Badge variant="outline" className={cn("border", timelogStatusBadgeClass(entry.status))}>
                                {formatUiStatusLabel(entry.status)}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-center">
                              {isActionable && entry.id > 0 ? (
                                <div className="flex justify-center gap-1">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    disabled={actionLoading}
                                    className={APPROVE_BUTTON_CLASS}
                                    onClick={() => handleApproveEntry(entry.id)}
                                  >
                                    Approve
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="destructive"
                                    size="xs"
                                    disabled={actionLoading}
                                    className="px-1.5 py-0.5 text-[10px]"
                                    onClick={() => setRejectAction({ entryId: entry.id })}
                                  >
                                    Reject
                                  </Button>
                                </div>
                              ) : (
                                <span className="text-xs text-wt-text-muted">—</span>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </WtTable>
                </ScrollableTable>
                {entriesPagination.showPagination ? (
                  <ListPagination
                    className="mt-3"
                    page={entriesPagination.page}
                    totalPages={entriesPagination.totalPages}
                    totalItems={entriesPagination.totalItems}
                    rangeStart={entriesPagination.rangeStart}
                    rangeEnd={entriesPagination.rangeEnd}
                    pageSize={entriesPagination.pageSize}
                    onPageChange={entriesPagination.setPage}
                    onPageSizeChange={entriesPagination.setPageSize}
                  />
                ) : null}
              </>
            )}
          </CardContent>
        </Card>
        <ApprovalRemarkModal
          open={rejectAction !== null}
          title="Reject Time Log Entry"
          actionLabel="Reject"
          actionVariant="destructive"
          loading={actionLoading}
          remarkPlaceholder="Rejection reason (required)"
          onConfirm={handleRejectConfirm}
          onCancel={() => {
            if (!actionLoading) setRejectAction(null);
          }}
        />
      </>
    );
  }

  if (projectsLoading && !projects.length) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-4">
          <WtLoaderCentered label="" />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <CardTitle className="self-start sm:self-center">Team Time Logs</CardTitle>
        <div className="flex flex-col items-start gap-2 min-[420px]:flex-row min-[420px]:items-end">
          <TimelogDateRangeFields
            fromDate={fromDate}
            toDate={toDate}
            onFromDateChange={setFromDate}
            onToDateChange={setToDate}
          />
          <RefreshIconButton
            onClick={() => void reload()}
            loading={projectsLoading || weekTotalsLoading}
          />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {projectsError ? (
          <p className="text-sm text-rose-400">{projectsError}</p>
        ) : null}
        {pendingApprovals.length ? (
          <div className="space-y-2 rounded-lg border border-[var(--wt-brand)]/30 bg-[var(--wt-brand-soft)]/40 p-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-wt-text">
                Pending Approvals ({pendingApprovals.length})
              </h3>
              <span className="text-xs text-wt-text-muted">
                Submitted time logs waiting for your review
              </span>
            </div>
            <ScrollableTable maxHeightClass="max-h-[min(50vh,420px)]" className="bg-wt-surface-1">
              <WtTable>
                <TableHeader className={WT_STICKY_TABLE_HEAD_CLASS}>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Employee</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-center">Hours</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-center">Approve / Reject</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingPagination.pageItems.map((item) => (
                    <TableRow key={item.timelog_id}>
                      <TableCell className="whitespace-normal">
                        <div className="font-medium text-wt-text">{item.employee_name}</div>
                        <div className="text-xs text-wt-text-muted">{item.employee_email}</div>
                      </TableCell>
                      <TableCell>{resolveTimelogProjectLabel(item, projects)}</TableCell>
                      <TableCell className="tabular-nums">{formatApiDateDisplay(item.log_date)}</TableCell>
                      <TableCell className="text-center tabular-nums">{item.hours}h</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className={cn("border", timelogStatusBadgeClass(item.status))}>
                          {formatUiStatusLabel(item.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex justify-center gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            disabled={actionLoading}
                            className={APPROVE_BUTTON_CLASS}
                            onClick={() => handleApproveEntry(item.timelog_id)}
                          >
                            Approve
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="xs"
                            disabled={actionLoading}
                            className="px-1.5 py-0.5 text-[10px]"
                            onClick={() => setRejectAction({ entryId: item.timelog_id })}
                          >
                            Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </WtTable>
            </ScrollableTable>
            {pendingPagination.showPagination ? (
              <ListPagination
                page={pendingPagination.page}
                totalPages={pendingPagination.totalPages}
                totalItems={pendingPagination.totalItems}
                rangeStart={pendingPagination.rangeStart}
                rangeEnd={pendingPagination.rangeEnd}
                pageSize={pendingPagination.pageSize}
                onPageChange={pendingPagination.setPage}
                onPageSizeChange={pendingPagination.setPageSize}
              />
            ) : null}
          </div>
        ) : null}
        <div className="space-y-3">
          <ProjectTimelogCardList
            projects={projectsPagination.pageItems}
            weekTotals={weekTotals}
            weekTotalsLoading={weekTotalsLoading}
            expandedProject={expandedProject}
            selectedEmployee={selectedEmployee}
            onToggleProject={toggleProject}
            onSelectEmployee={selectEmployee}
          />
          {projectsPagination.showPagination ? (
            <ListPagination
              page={projectsPagination.page}
              totalPages={projectsPagination.totalPages}
              totalItems={projectsPagination.totalItems}
              rangeStart={projectsPagination.rangeStart}
              rangeEnd={projectsPagination.rangeEnd}
              pageSize={projectsPagination.pageSize}
              onPageChange={projectsPagination.setPage}
              onPageSizeChange={projectsPagination.setPageSize}
            />
          ) : null}
        </div>
      </CardContent>
    </Card>
    <ApprovalRemarkModal
      open={rejectAction !== null}
      title="Reject Time Log Entry"
      actionLabel="Reject"
      actionVariant="destructive"
      loading={actionLoading}
      remarkPlaceholder="Rejection reason (required)"
      onConfirm={handleRejectConfirm}
      onCancel={() => {
        if (!actionLoading) setRejectAction(null);
      }}
    />
    </>
  );
}
