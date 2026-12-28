"use client";

import { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useDashboardAction } from "@/components/dashboard/shared/useDashboardAction";
import { PROJECT_TIMELOG_COPY as COPY } from "@/constants/projectTimelogs";
import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import type { ProjectWeekEmployeeTotal } from "@/hooks/timelog/useProjectTimelogs.types";
import { hrmsService } from "@/services/hrms.service";

type EmployeeDetailCache = {
  mode: "all" | "week";
  entries: DayTimelogEntry[];
  snapshot: null;
};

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

type ReviewScope = {
  employeeEntries: DayTimelogEntry[];
  selectedEmployee: string | null;
  expandedProject: string | null;
  weekTotals: Record<string, ProjectWeekEmployeeTotal[]>;
};

/** Approve or reject one entry from Team time, and keep the totals on screen in step. */
export function useProjectTimelogReview({ employeeEntries, selectedEmployee, expandedProject, weekTotals }: ReviewScope) {
  const queryClient = useQueryClient();
  const { actionLoading, runAction } = useDashboardAction();
  // UI state: the entry whose rejection reason is being written.
  const [rejectAction, setRejectAction] = useState<{ entryId: number } | null>(null);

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

  const applyTimelogStatus = useCallback(
    async (entryId: number, status: "APPROVED" | "REJECTED", remark = "") => {
      const entry = employeeEntries.find((item) => item.id === entryId);
      const ok = await runAction(
        status === "APPROVED" ? COPY.approveAction : COPY.rejectAction,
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

  return { actionLoading, rejectAction, setRejectAction, handleApproveEntry, handleRejectConfirm };
}
