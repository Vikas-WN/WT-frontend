"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useDashboardAction } from "@/components/dashboard/shared/useDashboardAction";
import { useTrainingAssessments, useTrainingParticipants, useTrainingScores } from "@/hooks/learning/useLearningTrainings";
import { SCORE_SHEET_COPY } from "@/constants/learning";
import { hrmsService } from "@/services/hrms.service";
import { traineeTableRowsFromParticipants } from "@/utils/learning/participants";
import { resolveLearningTrainerUserId } from "@/utils/learning/resolveTrainerUserId";
import { changedScores, savedDraft, scoreSheetRows, type ScoreDraft, type ScoreDrafts } from "@/utils/learning/scoreSheet";
import { findParticipantScoreForTrainee } from "@/utils/learning/trainingScores";

/** HR's score sheet for one training: the chosen assessment, a draft per trainee, saving and publishing. */
export function useTrainingScoreSheet(trainingId: string) {
  // The chosen assessment, and the scores typed so far for each assessment.
  const [assessmentId, setAssessmentId] = useState("");
  const [drafts, setDrafts] = useState<ScoreDrafts>({});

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

  const assessmentIds = useMemo(() => assessments.map((a) => String(a.id ?? "").trim()).filter(Boolean), [assessments]);
  const savedOf = (trainee: { userId: string; email?: string }) => findParticipantScoreForTrainee(savedScores, trainee.userId, trainee.email);
  const scoresByUser = scoreSheetRows(traineeRows, drafts[assessmentId], savedOf, assessmentId, assessmentIds);
  const setScore = (userId: string, draft: ScoreDraft) =>
    setDrafts((prev) => ({ ...prev, [assessmentId]: { ...prev[assessmentId], [userId]: draft } }));

  const saveScores = () =>
    void runAction("Save scores", async () => {
      if (!trainingId) throw new Error("Select a training.");
      if (!traineeRows.length) throw new Error("No trainees enrolled for this training.");
      if (!assessmentId) throw new Error("Select an assessment.");
      const { changed, missing } = changedScores(traineeRows, drafts[assessmentId], (row) => savedDraft(savedOf(row), assessmentId, assessmentIds));
      if (missing.length) throw new Error(SCORE_SHEET_COPY.missing(missing));
      if (!changed.length) throw new Error(SCORE_SHEET_COPY.unchanged);
      for (const { trainee, score, markCompleted } of changed) {
        await hrmsService.submitTrainingScores(trainingId, {
          user_id: await resolveLearningTrainerUserId(trainee.userId),
          scores_json: { [assessmentId]: score },
          mark_completed: markCompleted,
        });
      }
      await qc.invalidateQueries({ queryKey: ["learning"] });
      await qc.invalidateQueries({ queryKey: ["learning", "scores", trainingId] });
      // What was typed is saved now, so the sheet shows the server's marks again.
      setDrafts((prev) => ({ ...prev, [assessmentId]: {} }));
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
    assessmentId, setAssessmentId, scoresByUser, setScore, assessmentsQ, traineesQ, savedScoresQ,
    traineeRows, assessments, savedScores, marksAlreadyPublished, actionLoading, saveScores, publishScores,
  };
}
