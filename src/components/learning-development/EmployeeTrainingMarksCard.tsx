"use client";

import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { TrainingStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { useQueries } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { TRAININGS_HREF } from "@/constants/learning";
import {
  useHrTrainingsList,
  useOpenTrainingsList,
} from "@/hooks/learning/useLearningTrainings";
import { ApiError } from "@/api/error";
import { hrmsService } from "@/services/hrms.service";
import {
  findParticipantScoreForTrainee,
  normalizeMyTrainingMarks,
  normalizeTrainingScoresHrSnapshot,
  resolveOverallScorePercent,
  type MyTrainingMarks,
  type ParticipantTrainingScore,
} from "@/utils/learning/trainingScores";

type HrTrainingMarks = {
  trainingId: string;
  trainingName: string;
  enrollmentStatus: string;
  participant: ParticipantTrainingScore | null;
  assessments: Array<{ id: string; name: string; weightPercent: number; published: boolean }>;
  overall: number | null;
};

function formatTrainingScoresLabel(overall: number | null, hasAssessments: boolean): string {
  if (overall != null) return `${overall}%`;
  if (!hasAssessments) return "No assessment scores yet.";
  return "—";
}

interface ScoreRow {
  trainingId: string;
  trainingName: string;
  scoresLabel: string;
  status?: string;
}

/** Training scores as one pane; the HR version also shows each training's status. */
function TrainingScoresPane({ rows, loading, failed, empty, action, detailed = false }: { rows: ScoreRow[]; loading: boolean; failed: boolean; empty: string; action?: ReactNode; detailed?: boolean }) {
  return (
    <section aria-label="Training scores" className="wt-list-workspace">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-wt-border px-4 py-2.5">
        <h2 className="text-sm font-semibold text-wt-text">Training scores</h2>
        {action}
      </header>
      {loading ? (
        <TableRowsSkeleton rows={3} columns={detailed ? 3 : 2} />
      ) : rows.length === 0 ? (
        <p className="px-4 py-3 text-sm text-wt-text-muted">{failed ? "Couldn't load the training scores. Reload the page to try again." : empty}</p>
      ) : (
        <table aria-label="Training scores" className="wt-stack-table w-full text-sm">
          <thead>
            <tr className="border-b border-wt-border">{["Training", "Score", ...(detailed ? ["Status"] : [])].map((heading) => <th key={heading} scope="col" className="px-4 py-2 text-left">{heading}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-wt-border">
            {rows.map((row) => (
              <tr key={row.trainingId}>
                <td data-wide className="px-4 py-2 font-medium text-wt-text">{row.trainingName}</td>
                <td data-label="Score" className="px-4 py-2 tabular-nums text-wt-text">{row.scoresLabel}</td>
                {detailed ? <td data-label="Status" className="px-4 py-2">{row.status ? <TrainingStatusBadge status={row.status} /> : "—"}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function EmployeeTrainingMarksCardEmployee({
  enabled = true,
}: {
  enabled?: boolean;
}) {
  const openTrainingsQ = useOpenTrainingsList(enabled);

  const openTrainingIds = useMemo(
    () =>
      (openTrainingsQ.data ?? [])
        .map((row) => String(row.id ?? "").trim())
        .filter(Boolean),
    [openTrainingsQ.data]
  );

  const myMarksQueries = useQueries({
    queries: openTrainingIds.map((trainingId) => ({
      queryKey: ["learning", "my-marks", trainingId],
      enabled: Boolean(enabled),
      retry: false,
      staleTime: 30_000,
      queryFn: async () => {
        try {
          const res = await hrmsService.getMyTrainingMarks(trainingId);
          return normalizeMyTrainingMarks((res as { data?: unknown }).data ?? res);
        } catch (error) {
          if (error instanceof ApiError && (error.status === 403 || error.status === 404)) {
            return null;
          }
          throw error;
        }
      },
    })),
  });

  const employeeMarks = useMemo(
    () =>
      myMarksQueries
        .map((q) => q.data)
        .filter((m): m is MyTrainingMarks => Boolean(m && m.assessments.length)),
    [myMarksQueries]
  );

  const tableRows = useMemo(
    () =>
      employeeMarks
        .map((marks) => ({
          trainingId: marks.trainingId,
          trainingName: marks.trainingName,
          scoresLabel: formatTrainingScoresLabel(marks.finalScorePercent, marks.assessments.length > 0),
        }))
        .sort((a, b) => a.trainingName.localeCompare(b.trainingName)),
    [employeeMarks]
  );

  const loading = openTrainingsQ.isLoading || myMarksQueries.some((q) => q.isLoading);

  const failed = openTrainingsQ.isError || myMarksQueries.some((q) => q.isError);
  return <TrainingScoresPane rows={tableRows} loading={loading} failed={failed} empty="No published marks yet. Enroll in an open training and check back after HR publishes scores." />;
}

function EmployeeTrainingMarksCardHr({
  targetUserId,
  targetEmail,
  enabled = true,
}: {
  targetUserId?: string;
  targetEmail?: string;
  enabled?: boolean;
}) {
  const allTrainingsQ = useHrTrainingsList(enabled);

  const hrTrainingIds = useMemo(
    () =>
      (allTrainingsQ.data ?? [])
        .map((row) => String(row.id ?? "").trim())
        .filter(Boolean),
    [allTrainingsQ.data]
  );

  const trainingNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const row of allTrainingsQ.data ?? []) {
      const id = String(row.id ?? "").trim();
      if (!id) continue;
      map.set(id, String(row.name ?? `Training ${id}`).trim());
    }
    return map;
  }, [allTrainingsQ.data]);

  const hrScoresQueries = useQueries({
    queries: hrTrainingIds.map((trainingId) => ({
      queryKey: ["learning", "scores", trainingId],
      enabled: Boolean(enabled),
      staleTime: 30_000,
      queryFn: async () => {
        const res = await hrmsService.getTrainingScores(trainingId);
        return normalizeTrainingScoresHrSnapshot((res as { data?: unknown }).data ?? res);
      },
    })),
  });

  const hrMarks = useMemo((): HrTrainingMarks[] => {
    if (!targetUserId?.trim()) return [];
    const out: HrTrainingMarks[] = [];
    for (const query of hrScoresQueries) {
      const snapshot = query.data;
      if (!snapshot) continue;
      const participant = findParticipantScoreForTrainee(
        snapshot.participants,
        targetUserId,
        targetEmail
      );
      if (!participant) continue;
      const assessments = snapshot.assessments.length
        ? snapshot.assessments.map((a) => ({
            id: a.id,
            name: a.name,
            weightPercent: a.weightPercent,
            published: Boolean(a.marksPublishedAt),
          }))
        : [];
      const overall = resolveOverallScorePercent(
        participant,
        assessments.map((a) => ({ id: a.id, weight_percent: a.weightPercent }))
      );
      out.push({
        trainingId: snapshot.trainingId,
        trainingName: trainingNameById.get(snapshot.trainingId) ?? `Training ${snapshot.trainingId}`,
        enrollmentStatus: participant.isCompleted ? "COMPLETED" : "ENROLLED",
        participant,
        assessments,
        overall,
      });
    }
    return out.sort((a, b) => a.trainingName.localeCompare(b.trainingName));
  }, [targetUserId, targetEmail, hrScoresQueries, trainingNameById]);

  const tableRows = useMemo(
    () =>
      hrMarks.map((entry) => ({
        trainingId: entry.trainingId,
        trainingName: entry.trainingName,
        scoresLabel: formatTrainingScoresLabel(entry.overall, entry.assessments.length > 0),
        status: entry.enrollmentStatus,
      })),
    [hrMarks]
  );

  const loading = allTrainingsQ.isLoading || hrScoresQueries.some((q) => q.isLoading);

  const failed = allTrainingsQ.isError || hrScoresQueries.some((q) => q.isError);
  return (
    <TrainingScoresPane
      detailed
      rows={tableRows}
      loading={loading}
      failed={failed}
      empty="No training scores for this employee. Add them as a trainee and save their scores in Learning."
      action={<Link href={TRAININGS_HREF} className="text-sm font-medium text-wt-brand hover:underline">Manage trainings</Link>}
    />
  );
}

/** Employee profile: published marks via GET …/my-marks. HR: scores via GET …/scores. */
export function EmployeeTrainingMarksCard({
  variant,
  targetUserId,
  targetEmail,
  enabled = true,
}: {
  variant: "employee" | "hr";
  targetUserId?: string;
  targetEmail?: string;
  enabled?: boolean;
}) {
  if (variant === "hr") {
    return (
      <EmployeeTrainingMarksCardHr
        targetUserId={targetUserId}
        targetEmail={targetEmail}
        enabled={enabled}
      />
    );
  }
  return <EmployeeTrainingMarksCardEmployee enabled={enabled} />;
}
