"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { useState } from "react";

import { TableCheckbox } from "@/components/dashboard/ui/wtTable";
import { TabPane } from "@/components/learning-development/detail/TabPane";
import { TraineeScoreAnalytics } from "@/components/learning-development/TraineeScoreAnalytics";
import { SelectField } from "@/components/learning-development/ui/forms";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/input";
import { useTrainingScoreSheet } from "@/hooks/learning/useTrainingScoreSheet";
import { findParticipantScoreForTrainee, resolveOverallScorePercent } from "@/utils/learning/trainingScores";

export function ScoresTab({ trainingId }: { trainingId: string }) {
  const sheet = useTrainingScoreSheet(trainingId);
  // UI state: whether the question before the marks are emailed is open.
  const [askPublish, setAskPublish] = useState(false);
  const { assessmentId, scoresByUser, setScore, assessmentsQ, traineesQ, savedScoresQ, traineeRows, assessments, savedScores, marksAlreadyPublished, actionLoading } = sheet;
  const blocked = actionLoading || !traineeRows.length || !assessmentId;
  const hint = traineeRows.length === 0 ? "No trainees yet. Add them in the Trainees tab." : !assessmentId ? "Add an assessment first, in the Assessments tab." : null;

  return (
    <div className="space-y-4">
      <ConfirmDialog
        open={askPublish}
        title="Publish the marks?"
        description="Everyone in this training gets an email with their marks. This can't be undone."
        confirmLabel="Publish and email"
        onConfirm={() => { setAskPublish(false); sheet.publishScores(); }}
        onCancel={() => setAskPublish(false)}
      />
      <TabPane
        title="Scores"
        description={marksAlreadyPublished ? "The marks for this assessment are published." : "Save the scores first. Publishing then emails each person their marks."}
        query={traineesQ}
        action={
          <>
            <Button type="button" variant="outline" disabled={blocked || marksAlreadyPublished} onClick={() => setAskPublish(true)}>{marksAlreadyPublished ? "Published" : "Publish"}</Button>
            <Button type="button" disabled={blocked} onClick={sheet.saveScores}>{actionLoading ? "Saving…" : "Save scores"}</Button>
          </>
        }
      >
        <div className="border-b border-wt-border px-4 py-3">
          <SelectField
            label="Assessment"
            required
            className="w-full sm:w-80"
            value={assessmentId}
            onChange={sheet.setAssessmentId}
            disabled={assessmentsQ.isLoading}
            placeholder={assessmentsQ.isLoading ? "Loading…" : assessments.length ? "Select assessment" : "No assessments"}
            options={assessments.map((a) => {
              const id = String(a.id ?? "").trim();
              return { value: id, label: String(a.name ?? `Assessment ${id}`).trim() || id };
            })}
          />
        </div>
        {hint ? (
          <p className="px-4 py-3 text-sm text-wt-text-muted">{hint}</p>
        ) : (
          <table aria-label="Trainee scores" className="wt-stack-table w-full text-sm">
            <thead>
              <tr className="border-b border-wt-border">
                {["Trainee", "Score (%)", "Overall (%)", "Completed"].map((heading) => <th key={heading} scope="col" className="px-4 py-2 text-left">{heading}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-wt-border">
              {traineeRows.map((row) => {
                const draft = scoresByUser[row.userId];
                const overall = resolveOverallScorePercent(findParticipantScoreForTrainee(savedScores, row.userId, row.email), assessments);
                return (
                  <tr key={row.key}>
                    <td data-wide className="px-4 py-2 font-medium text-wt-text"><WithFace name={row.name} who={personKey({ email: row.email, userId: row.userId })}>{row.name}</WithFace></td>
                    <td data-label="Score (%)" className="px-4 py-2"><Input type="number" min={0} max={100} aria-label={`Score of ${row.name}`} className="w-24 tabular-nums" value={draft.scorePct} onChange={(e) => setScore(row.userId, { ...draft, scorePct: e.target.value })} /></td>
                    <td data-label="Overall (%)" className="px-4 py-2 tabular-nums">{overall != null ? `${overall}%` : "—"}</td>
                    <td data-label="Completed" className="px-4 py-2">
                      <label className="inline-flex min-h-6 items-center gap-2 text-wt-text-muted">
                        <TableCheckbox checked={draft.markCompleted} stopRowClick={false} aria-label={`Mark ${row.name} completed`} onCheckedChange={(checked) => setScore(row.userId, { ...draft, markCompleted: checked })} />
                        Mark completed
                      </label>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </TabPane>

      <TabPane title="All assessments" description="Everyone's score per assessment, with what you typed above.">
        <TraineeScoreAnalytics traineeRows={traineeRows} assessments={assessments} assessmentId={assessmentId} scoresByUser={scoresByUser} savedScores={savedScores} scoresLoading={savedScoresQ.isLoading} />
      </TabPane>
    </div>
  );
}
