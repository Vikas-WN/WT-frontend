import type { PulseProjectOption } from "@/hooks/pulse/usePulse";
import { groupValuesIntoThemes, themeAnswer } from "@/utils/valueThemes";
import { buildChecklist, summarizeChecklist, summarizeGroup, type ChecklistGroup } from "@/utils/pulseChecklist";
import type {
  CertificationItem,
  EmployeeSummary,
  KpiDefinitionItem,
  MonthlySubmissionDraftPayload,
  MonthlySubmissionItem,
  WebknotValueItem,
} from "@/types/kpi";

export const MAX_PROJECTS = 3;

export type ReviewStepId = "work" | "kpis" | "values" | "submit";

export const REVIEW_STEPS: readonly { id: ReviewStepId; title: string; hint: string }[] = [
  { id: "work", title: "Work & wins", hint: "Projects, certifications" },
  { id: "kpis", title: "KPIs", hint: "Rate each KPI" },
  { id: "values", title: "Webknot values", hint: "Rate each value" },
  { id: "submit", title: "Read through & submit", hint: "Check it all, then send" },
];

/** Everything the form validates against — fetched once, read-only here. */
export interface ReviewContext {
  kpiRows: KpiDefinitionItem[];
  valueRows: WebknotValueItem[];
  certRows: CertificationItem[];
  projectRows: PulseProjectOption[];
  /** Admins to choose from — non-null only for HR team members, who must pick one. */
  reviewerOptions: EmployeeSummary[] | null;
  /** KPI id → the level this person gave it last month, from a submitted review only. Absent when there is none. */
  lastMonth?: ReadonlyMap<number, number>;
}

export type StepProgress = { done: number; total: number };

export type ReviewProgress = Record<ReviewStepId, StepProgress> & {
  overall: StepProgress;
  canSubmit: boolean;
  /** Everything still to do, item by item — the shared "What's left" checklist. */
  checklist: ChecklistGroup[];
  /** What's still missing, in plain words — shown beside Submit. */
  missing: string[];
};

export function draftFromSubmission(row: MonthlySubmissionItem): MonthlySubmissionDraftPayload {
  return {
    month: row.month,
    submission_type: "EMPLOYEE_MONTHLY_SUBMISSION",
    kpi_ratings: row.kpi_ratings,
    value_ratings: row.value_ratings,
    certifications: row.certifications,
    project_codes: row.project_codes,
    recognitions: row.recognitions ?? [],
    recognitions_count: row.recognitions_count,
    reviewer_id: row.reviewer_id ?? null,
  };
}

/** The API rejects a rating below 1, so anything without a chosen level is not
 *  sent. */
export function toApiPayload(form: MonthlySubmissionDraftPayload): MonthlySubmissionDraftPayload {
  return {
    ...form,
    kpi_ratings: form.kpi_ratings.filter((r) => r.rating >= 1),
    value_ratings: form.value_ratings.filter((r) => r.rating >= 1),
  };
}

/** Mirrors the backend: the employee can only edit while the submission is
 *  with them — a fresh draft, or one sent back for changes. */
export function isEditable(row: MonthlySubmissionItem): boolean {
  const status = row.review_status;
  return !row.locked && (!status || status === "DRAFT" || status === "NEEDS_REVIEW");
}

/** Each wizard step's checklist groups, by index into REVIEW_STEPS. */
const CHECKLIST_STEPS = { projects: 0, certifications: 0, kpis: 1, values: 2, reviewer: 3 } as const;

function stepProgress(groups: ChecklistGroup[], keys: string[]): StepProgress {
  return groups
    .filter((g) => keys.includes(g.key))
    .reduce<StepProgress>(
      (acc, g) => {
        const { done, total } = summarizeGroup(g);
        return { done: acc.done + done, total: acc.total + total };
      },
      { done: 0, total: 0 }
    );
}

/** Matches the backend's rules, worked out live so the employee sees what is
 *  left instead of learning it from an error: 1–3 of the current projects
 *  (none when not on any), every KPI and value rated (with a reason at every level
 *  except Meets Expectations), a self
 *  review, and — DM / PM / AM / HR / Admin — a chosen HR or Admin reviewer. */
export function computeProgress(form: MonthlySubmissionDraftPayload, ctx: ReviewContext): ReviewProgress {
  // A draft can still hold a project the employee has since left — it isn't
  // listed, so it can't be unticked; only current projects count and are sent.
  const themes = groupValuesIntoThemes(ctx.valueRows);
  const selectedProjects = form.project_codes.filter((c) => ctx.projectRows.some((p) => p.code === c));
  const checklist = buildChecklist(
    {
      selfReview: true,
      kpis: ctx.kpiRows.map((k) => ({ id: k.id, name: k.kpi_name })),
      kpiRatings: Object.fromEntries(form.kpi_ratings.map((r) => [r.kpi_id, r.rating])),
      kpiComments: Object.fromEntries(form.kpi_ratings.map((r) => [r.kpi_id, r.comment])),
      // Webknot values are answered one theme at a time, so a theme is one checklist item (its first value's id
      // stands for it). themeAnswer reads the first value not yet explained, so the item is done only once every
      // value in the theme has a rating and a long-enough reason.
      values: themes.map((t) => ({ id: t.id, name: t.title })),
      valueRatings: Object.fromEntries(themes.map((t) => [t.id, themeAnswer(t, form.value_ratings).rating ?? 0])),
      valueComments: Object.fromEntries(themes.map((t) => [t.id, themeAnswer(t, form.value_ratings).comment])),
      projects: { required: ctx.projectRows.length > 0, selected: selectedProjects.length, max: MAX_PROJECTS },
      certifications: form.certifications.map((c) => ({
        id: c.certification_id,
        name: ctx.certRows.find((r) => r.id === c.certification_id)?.name ?? `Certification #${c.certification_id}`,
        proof: c.proof ?? "",
      })),
      reviewer: {
        required: ctx.reviewerOptions !== null,
        chosen: ctx.reviewerOptions?.some((r) => r.id === form.reviewer_id) ?? false,
      },
    },
    CHECKLIST_STEPS
  );
  const summary = summarizeChecklist(checklist);
  const workGroups = stepProgress(checklist, ["projects", "certifications"]);
  const work = workGroups.total > 0 ? workGroups : { done: 1, total: 1 };
  return {
    work,
    kpis: stepProgress(checklist, ["kpis"]),
    values: stepProgress(checklist, ["values"]),
    submit: stepProgress(checklist, ["reviewer"]),
    overall: { done: summary.done, total: summary.total },
    canSubmit: summary.complete,
    checklist,
    missing: checklist.flatMap((g) => g.items.filter((i) => !i.done).map((i) => `${i.label} (${i.missing})`)),
  };
}
