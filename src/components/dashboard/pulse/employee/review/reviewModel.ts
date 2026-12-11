import type { PulseProjectOption } from "@/hooks/pulse/usePulse";
import { groupValuesIntoThemes, themeAnswer } from "@/utils/valueThemes";
import { buildChecklist, summarizeChecklist, summarizeGroup, type ChecklistGroup } from "@/utils/pulseChecklist";
import { kpiParameterNames } from "@/utils/kpiParameters";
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
  /** Managers the employee can choose to review them (every active Manager / DM / AM). Null when they don't choose
   *  managers (a manager's own review goes to an HR/Admin reviewer) or the list isn't loaded. */
  managerOptions?: EmployeeSummary[] | null;
  /** The manager list failed to load (no data to show). Choosing managers stays required, so Submit stays blocked
   *  instead of the review going out to nobody chosen. */
  managerOptionsFailed?: boolean;
  /** Fetch the manager list again after it failed. */
  onRetryManagerOptions?: () => void;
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
    parameter_comments: Object.entries(row.parameter_comments ?? {}).map(([parameter, comment]) => ({ parameter, comment })),
    selected_manager_ids: row.selected_manager_ids ?? null,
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

/** A manager the employee can choose: one of the chosen projects' managers, with the projects they manage. */
export interface ManagerChoice {
  manager: EmployeeSummary;
  projects: string[];
}

/** The managers of the chosen (current) projects, each once, by name. */
export function managerChoices(form: MonthlySubmissionDraftPayload, ctx: ReviewContext): ManagerChoice[] {
  const byId = new Map<number, ManagerChoice>();
  for (const project of ctx.projectRows) {
    if (!form.project_codes.includes(project.code)) continue;
    for (const manager of project.managers) {
      const choice = byId.get(manager.id) ?? { manager, projects: [] };
      choice.projects.push(project.name);
      byId.set(manager.id, choice);
    }
  }
  return [...byId.values()].sort((a, b) => a.manager.name.localeCompare(b.manager.name));
}

/** Who the review goes to: the ticked managers still on a chosen project — every one of them when the draft never
 *  recorded a choice (it predates choosing). */
export function chosenManagerIds(form: MonthlySubmissionDraftPayload, ctx: ReviewContext): number[] {
  const available = managerChoices(form, ctx).map((c) => c.manager.id);
  if (form.selected_manager_ids == null) return available;
  return available.filter((id) => form.selected_manager_ids?.includes(id));
}

/** The managers the employee chose, among those they can choose (projects have no fixed managers, so this is not
 *  tied to the projects picked). Nothing chosen yet means none. */
export function chosenManagerIdsFromOptions(form: MonthlySubmissionDraftPayload, ctx: ReviewContext): number[] {
  const options = new Set((ctx.managerOptions ?? []).map((m) => m.id));
  return [...new Set(form.selected_manager_ids ?? [])].filter((id) => options.has(id));
}

/** Mirrors the backend: the employee can only edit while the submission is
 *  with them — a fresh draft, or one sent back for changes. */
export function isEditable(row: MonthlySubmissionItem): boolean {
  const status = row.review_status;
  return !row.locked && (!status || status === "DRAFT" || status === "NEEDS_REVIEW");
}

/** Each wizard step's checklist groups, by index into REVIEW_STEPS. */
const CHECKLIST_STEPS = { projects: 0, managers: 0, certifications: 0, kpis: 1, parameters: 1, values: 2, reviewer: 3 } as const;

/** The employee's overall comment on one KPI parameter ("" when none yet). */
export function parameterCommentOf(form: MonthlySubmissionDraftPayload, parameter: string): string {
  return form.parameter_comments?.find((p) => p.parameter === parameter)?.comment ?? "";
}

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
      parameters: kpiParameterNames(ctx.kpiRows).map((name) => ({ name, comment: parameterCommentOf(form, name) })),
      // Webknot values are answered one theme at a time, so a theme is one checklist item (its first value's id
      // stands for it). themeAnswer reads the first value not yet explained, so the item is done only once every
      // value in the theme has a rating and a long-enough reason.
      values: themes.map((t) => ({ id: t.id, name: t.title })),
      valueRatings: Object.fromEntries(themes.map((t) => [t.id, themeAnswer(t, form.value_ratings).rating ?? 0])),
      valueComments: Object.fromEntries(themes.map((t) => [t.id, themeAnswer(t, form.value_ratings).comment])),
      projects: { required: ctx.projectRows.length > 0, selected: selectedProjects.length, max: MAX_PROJECTS },
      // Managers' own reviews go to the HR/Admin they pick instead, so only employees choose managers.
      managers: {
        required: ctx.reviewerOptions === null && (Boolean(ctx.managerOptionsFailed) || (ctx.managerOptions?.length ?? 0) > 0),
        selected: chosenManagerIdsFromOptions(form, ctx).length,
      },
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
  const workGroups = stepProgress(checklist, ["projects", "managers", "certifications"]);
  const work = workGroups.total > 0 ? workGroups : { done: 1, total: 1 };
  return {
    work,
    kpis: stepProgress(checklist, ["kpis", "parameters"]),
    values: stepProgress(checklist, ["values"]),
    submit: stepProgress(checklist, ["reviewer"]),
    overall: { done: summary.done, total: summary.total },
    canSubmit: summary.complete,
    checklist,
    missing: checklist.flatMap((g) => g.items.filter((i) => !i.done).map((i) => `${i.label} (${i.missing})`)),
  };
}
