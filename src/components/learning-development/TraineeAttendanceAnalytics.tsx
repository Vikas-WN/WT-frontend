"use client";

import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { useQueries } from "@tanstack/react-query";
import { useMemo } from "react";
import type { TraineeTableRow } from "@/utils/learning/participants";
import { toPagedRows } from "@/utils/apiRows";
import { hrmsService } from "@/services/hrms.service";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { formatUiStatusLabel } from "@/utils/statusLabel";

function isPresentStatus(status: string): boolean {
  return status.trim().toUpperCase() === "PRESENT";
}

function isAbsentStatus(status: string): boolean {
  return status.trim().toUpperCase() === "ABSENT";
}

export function TraineeAttendanceAnalytics({
  trainingId,
  employeeUserId,
  traineeRows,
  sessions,
}: {
  trainingId: string;
  employeeUserId: string;
  traineeRows: TraineeTableRow[];
  sessions: Array<Record<string, unknown>>;
}) {
  const trainee = useMemo(
    () => traineeRows.find((r) => r.userId === employeeUserId),
    [traineeRows, employeeUserId]
  );

  const sessionAttendanceQueries = useQueries({
    queries: sessions.map((session) => {
      const sessionId = String(session.id ?? "").trim();
      return {
        queryKey: ["learning", "attendance", trainingId, sessionId],
        enabled: Boolean(trainingId && sessionId && employeeUserId),
        staleTime: 60_000,
        queryFn: async () => {
          const res = await hrmsService.getAttendance(trainingId, sessionId);
          const rows = toPagedRows(res.data ?? res);
          const match = rows.find(
            (r) =>
              String(r.user_id ?? r.userId ?? "").trim() === employeeUserId ||
              String(r.user_id ?? r.userId ?? "").trim() === String(Number(employeeUserId))
          );
          const status = String(
            match?.attendance_status ?? match?.attendanceStatus ?? "Not recorded"
          ).trim();
          return {
            sessionId,
            sessionDate: formatApiDateDisplay(
              String(session.session_date ?? session.sessionDate ?? "")
            ),
            status,
          };
        },
      };
    }),
  });

  if (!employeeUserId) {
    return (
      <p className="px-4 py-3 text-sm text-wt-text-muted">
        Choose a trainee to see how many sessions they came to.
      </p>
    );
  }

  if (!trainee) {
    return <p className="px-4 py-3 text-sm text-wt-text-muted">This person is not enrolled in this training.</p>;
  }

  const isLoading = sessionAttendanceQueries.some((q) => q.isLoading);
  const sessionRows = sessionAttendanceQueries.map((q) => q.data).filter(Boolean) as Array<{
    sessionId: string;
    sessionDate: string;
    status: string;
  }>;

  const totalSessions = sessions.length;
  const attended = sessionRows.filter((r) => isPresentStatus(r.status)).length;
  const absent = sessionRows.filter((r) => isAbsentStatus(r.status)).length;
  const notRecorded = totalSessions - attended - absent;
  const attendancePercent =
    totalSessions > 0 ? Math.round((attended / totalSessions) * 1000) / 10 : 0;

  if (isLoading) return <TableRowsSkeleton rows={3} columns={2} />;
  if (totalSessions === 0) return <p className="px-4 py-3 text-sm text-wt-text-muted">No sessions for this training yet.</p>;

  return (
    <>
      <SummaryStrip
        label={`Attendance of ${trainee.name}`}
        className="rounded-none border-0 border-b"
        items={[
          { id: "total", label: "Sessions", value: totalSessions },
          { id: "attended", label: "Attended", value: attended, tone: "success" },
          { id: "absent", label: "Absent", value: absent, hint: notRecorded > 0 ? `${notRecorded} not recorded` : undefined },
          { id: "rate", label: "Attendance rate", value: `${attendancePercent}%`, hint: `${attended} of ${totalSessions} sessions` },
        ]}
      />
      <ul className="divide-y divide-wt-border">
        {sessionRows.map((row) => (
          <li key={row.sessionId} className="flex items-center justify-between gap-4 px-4 py-2 text-sm">
            <span className="tabular-nums text-wt-text">{row.sessionDate}</span>
            <span className={isPresentStatus(row.status) ? "font-medium text-wt-success" : isAbsentStatus(row.status) ? "font-medium text-wt-danger" : "text-wt-text-muted"}>{formatUiStatusLabel(row.status)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
