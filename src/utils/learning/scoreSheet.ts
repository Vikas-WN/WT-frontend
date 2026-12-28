import type { ParticipantTrainingScore } from "@/utils/learning/trainingScores";

export type ScoreDraft = { scorePct: string; markCompleted: boolean };
/** What was typed, for each assessment and then each person. */
export type ScoreDrafts = Record<string, Record<string, ScoreDraft>>;

type Trainee = { userId: string; name: string };
type FindSaved = (trainee: Trainee) => ParticipantTrainingScore | undefined;

/** What one person's row shows before anything is typed: the saved mark of this assessment, or an empty box. */
export function savedDraft(saved: ParticipantTrainingScore | undefined, assessmentId: string, assessmentIds: string[]): ScoreDraft {
  const hasScore = (id: string) => Number.isFinite(saved?.scoresJson[id]);
  if (hasScore(assessmentId)) return { scorePct: String(saved?.scoresJson[assessmentId]), markCompleted: saved?.isCompleted ?? false };
  // The server completes a person only when every assessment has a mark, so suggest it only for the last one.
  return { scorePct: "", markCompleted: assessmentIds.every((id) => id === assessmentId || hasScore(id)) };
}

/** The rows to send: only those that differ from what is saved. `missing` names people whose change has no valid mark. */
export function changedScores<T extends Trainee>(trainees: T[], drafts: Record<string, ScoreDraft> | undefined, original: (trainee: T) => ScoreDraft) {
  const changed: { trainee: T; score: number; markCompleted: boolean }[] = [];
  const missing: string[] = [];
  for (const trainee of trainees) {
    const draft = drafts?.[trainee.userId];
    const before = original(trainee);
    if (!draft || (draft.scorePct.trim() === before.scorePct && draft.markCompleted === before.markCompleted)) continue;
    const score = Number(draft.scorePct);
    if (!draft.scorePct.trim() || !Number.isFinite(score) || score < 0 || score > 100) missing.push(trainee.name);
    else changed.push({ trainee, score, markCompleted: draft.markCompleted });
  }
  return { changed, missing };
}

/** Every person's row for the chosen assessment: what was typed for it, else what is saved for it. */
export function scoreSheetRows(trainees: Trainee[], drafts: Record<string, ScoreDraft> | undefined, find: FindSaved, assessmentId: string, assessmentIds: string[]): Record<string, ScoreDraft> {
  return Object.fromEntries(trainees.map((trainee) => [trainee.userId, drafts?.[trainee.userId] ?? savedDraft(find(trainee), assessmentId, assessmentIds)]));
}
