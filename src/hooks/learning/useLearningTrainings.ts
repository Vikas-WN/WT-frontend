"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AudienceSpec } from "@/types/audience";
import { hrmsService } from "@/services/hrms.service";
import { toPagedRows } from "@/utils/apiRows";
import {
  normalizeParticipantRows,
  participantListFromApiEnvelope,
} from "@/utils/learning/participants";
import { normalizeTrainingTrainerRows, trainerListFromApiEnvelope } from "@/utils/learning/trainers";
import {
  normalizeMyTrainingMarks,
  normalizeTrainingScoresHrSnapshot,
} from "@/utils/learning/trainingScores";
import {
  MY_TRAININGS_QUERY_KEY,
  OPEN_TRAININGS_QUERY_KEY,
  TRAININGS_LIST_QUERY_KEY,
  fetchMyTrainingsRows,
  fetchOpenTrainingsRows,
  fetchTrainingsListRows,
  findTrainingInList,
} from "@/utils/learning/trainingsList";

/** HR/Admin only — GET /api/v1/trainings */
export function useHrTrainingsList(enabled = true) {
  return useQuery({
    queryKey: [...TRAININGS_LIST_QUERY_KEY],
    enabled,
    queryFn: async () => {
      const res = await hrmsService.getTrainings();
      return toPagedRows(res.data ?? res);
    },
    staleTime: 30_000,
  });
}

/** @deprecated Use useHrTrainingsList for HR or useOpenTrainingsList for employees. */
export const useTrainingsList = useHrTrainingsList;

/** All employees — GET /api/v1/trainings/open */
export function useOpenTrainingsList(enabled = true) {
  return useQuery({
    queryKey: [...OPEN_TRAININGS_QUERY_KEY],
    enabled,
    queryFn: async () => {
      const res = await hrmsService.getOpenTrainings();
      return toPagedRows((res as { data?: unknown }).data ?? res);
    },
    staleTime: 30_000,
  });
}

/** The trainings the signed-in person is enrolled in — GET /api/v1/trainings/mine (withdrawn ones left out). */
export function useMyTrainingsList(enabled = true) {
  return useQuery({
    queryKey: [...MY_TRAININGS_QUERY_KEY],
    enabled,
    queryFn: async () => {
      const res = await hrmsService.getMyTrainings();
      const rows = toPagedRows((res as { data?: unknown }).data ?? res);
      return rows.filter((row) => String(row.enrollment_status ?? "").toUpperCase() !== "WITHDRAWN");
    },
    staleTime: 30_000,
  });
}

/** Training catalog for the current access level (HR list vs open catalog). */
export function useLearningTrainingsList(hasHrAccess: boolean) {
  return useQuery({
    queryKey: hasHrAccess ? [...TRAININGS_LIST_QUERY_KEY] : [...OPEN_TRAININGS_QUERY_KEY],
    queryFn: async () => {
      if (hasHrAccess) {
        const res = await hrmsService.getTrainings();
        return toPagedRows(res.data ?? res);
      }
      const res = await hrmsService.getOpenTrainings();
      return toPagedRows((res as { data?: unknown }).data ?? res);
    },
    staleTime: 30_000,
  });
}

export function useCreateTraining() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => hrmsService.createTraining(payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: [...TRAININGS_LIST_QUERY_KEY] });
      await qc.invalidateQueries({ queryKey: [...OPEN_TRAININGS_QUERY_KEY] });
      await qc.invalidateQueries({ queryKey: ["learning", "training"] });
    },
  });
}

export function useUpdateTraining(trainingId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => {
      if (!trainingId?.trim()) throw new Error("Training id required.");
      return hrmsService.updateTraining(trainingId.trim(), payload);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: [...TRAININGS_LIST_QUERY_KEY] });
      await qc.invalidateQueries({ queryKey: [...OPEN_TRAININGS_QUERY_KEY] });
      await qc.invalidateQueries({ queryKey: ["learning", "training"] });
    },
  });
}

/** Resolves training metadata from the HR list, or (employees) GET /trainings/open then GET /trainings/mine. */
export function useTrainingDetail(
  trainingId: string | undefined,
  enabled: boolean,
  options?: { employeeView?: boolean }
) {
  const queryClient = useQueryClient();
  const employeeView = Boolean(options?.employeeView);
  return useQuery({
    queryKey: ["learning", "training", trainingId, employeeView ? "employee" : "hr"],
    enabled: Boolean(enabled && trainingId?.trim()),
    retry: false,
    staleTime: 30_000,
    queryFn: async () => {
      const rows = employeeView
        ? await fetchOpenTrainingsRows(queryClient)
        : await fetchTrainingsListRows(queryClient);
      let found = findTrainingInList(rows, trainingId!);
      if (!found && employeeView) {
        // An assigned (e.g. mandatory) training is not in the open catalog, but it is in my own list.
        found = findTrainingInList(await fetchMyTrainingsRows(queryClient), trainingId!);
      }
      if (!found) {
        throw new Error(
          employeeView
            ? "Training not found. You can see open trainings and the ones assigned to you."
            : "It may have been removed, or the link is wrong."
        );
      }
      return found;
    },
  });
}

export function useTrainingSessions(trainingId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ["learning", "sessions", trainingId],
    enabled: Boolean(enabled && trainingId?.trim()),
    queryFn: async () => {
      const res = await hrmsService.getTrainingSessions(trainingId!);
      return toPagedRows(res.data ?? res);
    },
  });
}

export function useTrainingMaterials(trainingId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ["learning", "materials", trainingId],
    enabled: Boolean(enabled && trainingId?.trim()),
    queryFn: async () => {
      const res = await hrmsService.getTrainingMaterials(trainingId!);
      return toPagedRows(res.data ?? res);
    },
  });
}

export function useTrainingAssessments(trainingId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ["learning", "assessments", trainingId],
    enabled: Boolean(enabled && trainingId?.trim()),
    queryFn: async () => {
      const res = await hrmsService.getAssessments(trainingId!);
      return toPagedRows(res.data ?? res);
    },
  });
}

export function useTrainingAnalytics(trainingId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ["learning", "analytics", trainingId],
    enabled: Boolean(enabled && trainingId?.trim()),
    queryFn: async () => {
      const res = await hrmsService.getTrainingAnalytics(trainingId!);
      return ((res as { data?: unknown }).data ?? res) as Record<string, unknown>;
    },
  });
}

/** GET /api/v1/trainings/{training_id}/trainers — list trainers for a training. */
export function useTrainingTrainers(trainingId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ["learning", "trainers", trainingId],
    enabled: Boolean(enabled && trainingId?.trim()),
    staleTime: 30_000,
    queryFn: async () => {
      const res = await hrmsService.getTrainingTrainers(trainingId!);
      const fromEnvelope = trainerListFromApiEnvelope(res);
      const raw = fromEnvelope.length
        ? fromEnvelope
        : toPagedRows((res as { data?: unknown }).data ?? res);
      return normalizeTrainingTrainerRows(raw);
    },
  });
}

export function useTrainingScores(trainingId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ["learning", "scores", trainingId],
    enabled: Boolean(enabled && trainingId?.trim()),
    staleTime: 30_000,
    queryFn: async () => {
      const res = await hrmsService.getTrainingScores(trainingId!);
      return normalizeTrainingScoresHrSnapshot((res as { data?: unknown }).data ?? res);
    },
  });
}

/** GET /api/v1/trainings/{training_id}/my-marks — enrolled employee's published scores. */
export function useMyTrainingMarks(trainingId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ["learning", "my-marks", trainingId],
    enabled: Boolean(enabled && trainingId?.trim()),
    retry: false,
    staleTime: 30_000,
    queryFn: async () => {
      const res = await hrmsService.getMyTrainingMarks(trainingId!);
      const normalized = normalizeMyTrainingMarks((res as { data?: unknown }).data ?? res);
      if (!normalized) {
        throw new Error("No marks returned for this training.");
      }
      return normalized;
    },
  });
}

export function useTrainingParticipants(trainingId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ["learning", "participants", trainingId],
    enabled: Boolean(enabled && trainingId?.trim()),
    queryFn: async () => {
      const res = await hrmsService.getTrainingParticipants(trainingId!);
      const fromEnvelope = participantListFromApiEnvelope(res);
      const raw = fromEnvelope.length ? fromEnvelope : toPagedRows((res as { data?: unknown }).data ?? res);
      return normalizeParticipantRows(raw);
    },
  });
}

/** Add everyone an audience reaches (people, departments, projects, team, everyone) to a training. */
export function useAddTrainingAudience(trainingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (audience: AudienceSpec) => {
      const res = await hrmsService.addTrainingParticipants(trainingId, { audience });
      return toPagedRows((res as { data?: unknown }).data ?? res).length;
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["learning", "participants", trainingId] });
    },
  });
}
