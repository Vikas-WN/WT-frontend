"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useDashboardAction } from "@/components/dashboard/shared/useDashboardAction";
import { useTrainingAssessments, useTrainingParticipants, useTrainingScores } from "@/hooks/learning/useLearningTrainings";
import { hrmsService } from "@/services/hrms.service";
import { traineeTableRowsFromParticipants } from "@/utils/learning/participants";
import { resolveLearningTrainerUserId } from "@/utils/learning/resolveTrainerUserId";
import { findParticipantScoreForTrainee } from "@/utils/learning/trainingScores";

export type ScoreDraft = { scorePct: string; markCompleted: boolean };
export const EMPTY_SCORE: ScoreDraft = { scorePct: "0", markCompleted: true };

/** HR's score sheet for one training: the chosen assessment, a draft per trainee, saving and publishing. */
export function useTrainingScoreSheet(trainingId: string) {
  // The chosen assessment, and the scores typed so far.
  const [assessmentId, setAssessmentId] = useState("");
  const [scoresByUser, setScoresByUser] = useState<Record<string, ScoreDraft>>({});

  const assessmentsQ = useTrainingAssessments(trainingId, Boolean(trainingId));
  const traineesQ = useTrainingParticipants(trainingId, Boolean(trainingId));
  const savedScoresQ = useTrainingScores(
    trainingId,
    Boolean(trainingId)
  );
  const qc = useQueryClient();
  const { actionLoading, runAction } = useDashboardAction();

  const traineeRows = useMemo(
    () => traineeTableRowsFromParticipants(traineesQ.data ?? []),
    [traineesQ.data]
  );

  const assessments = useMemo(() => assessmentsQ.data ?? [], [assessmentsQ.data]);
  const scoresSnapshot = savedScoresQ.data ?? null;
  const savedScores = useMemo(
    () => scoresSnapshot?.participants ?? [],
    [scoresSnapshot]
  );

  const selectedAssessment = useMemo(
    () => assessments.find((a) => String(a.id ?? "").trim() === assessmentId.trim()),
    [assessments, assessmentId]
  );

  const marksPublishedAt = String(
    selectedAssessment?.marks_published_at ??
      selectedAssessment?.marksPublishedAt ??
      ""
  ).trim();

  const marksAlreadyPublished = Boolean(marksPublishedAt);

  useEffect(() => {
    if (!assessments.length) {
      setAssessmentId("");
      return;
    }
    const stillValid = assessments.some((a) => String(a.id ?? "") === assessmentId);
    if (!stillValid) {
      setAssessmentId(String(assessments[0]?.id ?? "").trim());
    }
  }, [assessments, assessmentId]);

  useEffect(() => {
    setScoresByUser((prev) => {
      const next: Record<string, ScoreDraft> = {};
      for (const row of traineeRows) {
        next[row.userId] = prev[row.userId] ?? EMPTY_SCORE;
      }
      return next;
    });
  }, [traineeRows]);

  useEffect(() => {
    const assessId = assessmentId.trim();
    if (!assessId || !savedScores.length) return;
    setScoresByUser((prev) => {
      const next = { ...prev };
      for (const row of traineeRows) {
        const participant = findParticipantScoreForTrainee(
          savedScores,
          row.userId,
          row.email
        );
        const score = participant?.scoresJson[assessId];
        if (score == null || !Number.isFinite(score)) continue;
        next[row.userId] = {
          scorePct: String(score),
          markCompleted: participant?.isCompleted ?? prev[row.userId]?.markCompleted ?? false,
        };
      }
      return next;
    });
  }, [savedScores, assessmentId, traineeRows]);

  const saveScores = () =>
    void runAction("Save scores", async () => {
      if (!trainingId) throw new Error("Select a training.");
      if (!traineeRows.length) throw new Error("No trainees enrolled for this training.");
      const assessId = assessmentId.trim() || String(assessments[0]?.id ?? "1").trim() || "1";
      if (!assessId) throw new Error("Select an assessment.");
      for (const row of traineeRows) {
        const draft = scoresByUser[row.userId] ?? EMPTY_SCORE;
        const pct = Number(draft.scorePct);
        const userId = await resolveLearningTrainerUserId(row.userId);
        await hrmsService.submitTrainingScores(trainingId, {
          user_id: userId,
          scores_json: { [assessId]: Number.isFinite(pct) ? pct : 0 },
          mark_completed: draft.markCompleted,
        });
      }
      await qc.invalidateQueries({ queryKey: ["learning"] });
      await qc.invalidateQueries({ queryKey: ["learning", "scores", trainingId] });
    });

  const publishScores = () =>
    void runAction("Publish scores", async () => {
      const assessId = assessmentId.trim();
      if (!trainingId) throw new Error("Select a training.");
      if (!assessId) throw new Error("Select an assessment.");
      if (!traineeRows.length) throw new Error("No trainees enrolled for this training.");
      await hrmsService.publishTrainingMarks(trainingId, assessId);
      await qc.invalidateQueries({ queryKey: ["learning", "assessments", trainingId] });
      await qc.invalidateQueries({ queryKey: ["learning", "scores", trainingId] });
      await qc.invalidateQueries({ queryKey: ["learning", "my-marks", trainingId] });
    });

  return {
    assessmentId, setAssessmentId, scoresByUser, setScoresByUser, assessmentsQ, traineesQ, savedScoresQ,
    traineeRows, assessments, savedScores, marksAlreadyPublished, actionLoading, saveScores, publishScores,
  };
}
