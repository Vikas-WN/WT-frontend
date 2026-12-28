"use client";

import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  WtTable,
} from "@/components/dashboard/ui/wtTable";
import { useQueries } from "@tanstack/react-query";
import { useMemo } from "react";
import { ApiError } from "@/api/error";
import { useOpenTrainingsList } from "@/hooks/learning/useLearningTrainings";
import { hrmsService } from "@/services/hrms.service";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { normalizeMyTrainingMarks } from "@/utils/learning/trainingScores";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { PROFILE_TABLE_CLASS } from "@/components/dashboard/profile/profileTableStyles";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TrainingStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { RECORD_COPY as COPY } from "@/constants/employeeRecord";

const LOAD_FAILED = "We couldn't load your trainings";

function displayValue(value: unknown): string {
  const text = String(value ?? "").trim();
  return text && text !== "—" ? text : "—";
}

function readTrainingName(row: Record<string, unknown>): string {
  return displayValue(row.name ?? row.training_name ?? row.trainingName);
}

function readTrainingStatus(row: Record<string, unknown>): string {
  return displayValue(row.status ?? row.enrollment_status ?? row.enrollmentStatus);
}

function readCompletionDate(row: Record<string, unknown>): string {
  const status = String(row.status ?? row.enrollment_status ?? row.enrollmentStatus ?? "")
    .trim()
    .toUpperCase();
  const isCompleted = status === "COMPLETED" || status === "COMPLETE" || status === "FINISHED";
  if (!isCompleted) return "—";

  const raw =
    row.completion_date ??
    row.completionDate ??
    row.completed_at ??
    row.completedAt ??
    row.end_date ??
    row.endDate;
  const text = String(raw ?? "").trim();
  if (!text || text === "—") return "—";
  return formatApiDateDisplay(text);
}

function readAssessmentScore(
  trainingId: string,
  marksByTrainingId: Map<string, ReturnType<typeof normalizeMyTrainingMarks>>
): string {
  const marks = marksByTrainingId.get(trainingId);
  if (marks?.finalScorePercent == null) return "—";
  return `${marks.finalScorePercent}%`;
}

function trainingRowKey(row: Record<string, unknown>, index: number): string {
  const id = String(row.id ?? "").trim();
  return id || `training-${index}`;
}

export function ProfileEmployeeTrainingsSection({ enabled = true }: { enabled?: boolean }) {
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

  const marksByTrainingId = useMemo(() => {
    const map = new Map<string, ReturnType<typeof normalizeMyTrainingMarks>>();
    openTrainingIds.forEach((trainingId, index) => {
      map.set(trainingId, myMarksQueries[index]?.data ?? null);
    });
    return map;
  }, [openTrainingIds, myMarksQueries]);

  const rows = useMemo(
    () =>
      [...(openTrainingsQ.data ?? [])].sort((a, b) =>
        readTrainingName(a).localeCompare(readTrainingName(b), undefined, { sensitivity: "base" })
      ),
    [openTrainingsQ.data]
  );

  if (openTrainingsQ.isLoading) return <div className="wt-list-workspace"><TableRowsSkeleton rows={3} columns={4} /></div>;
  if (openTrainingsQ.isError) {
    return <EmptyState title={LOAD_FAILED} description={COPY.loadFailedHint} action={<Button variant="outline" onClick={() => void openTrainingsQ.refetch()}>{COPY.retry}</Button>} />;
  }
  if (!rows.length) return <EmptyState title={COPY.noTrainings} description={COPY.noTrainingsHint} />;

  return (
    <div className="wt-list-workspace">
      <div role="region" aria-label={COPY.trainings} tabIndex={0} className="overflow-x-auto">
        <WtTable className={PROFILE_TABLE_CLASS}>
          <TableHeader>
            <TableRow>
              <TableHead>Training</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Completed on</TableHead>
              <TableHead className="text-right">Assessment score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, index) => {
              const status = readTrainingStatus(row);
              return (
                <TableRow key={trainingRowKey(row, index)}>
                  <TableCell className="font-medium">{readTrainingName(row)}</TableCell>
                  <TableCell>{status === "—" ? "—" : <TrainingStatusBadge status={status} />}</TableCell>
                  <TableCell className="tabular-nums">{readCompletionDate(row)}</TableCell>
                  <TableCell className="text-right tabular-nums">{readAssessmentScore(String(row.id ?? "").trim(), marksByTrainingId)}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </WtTable>
      </div>
    </div>
  );
}
