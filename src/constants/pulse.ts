import type { InsightsFilterParams, SubmissionCycleScope } from "@/types/kpi";

/** TanStack Query keys for Pulse. Everything lives under "pulse" so one
 *  invalidation refreshes every Pulse screen after a write. */
export const PULSE_QUERY_KEYS = {
  all: ["pulse"] as const,
  window: (month: string, purpose: string) => ["pulse", "window", month, purpose] as const,
  mySubmission: (month: string) => ["pulse", "my-submission", month] as const,
  history: ["pulse", "my-history"] as const,
  draft: (month: string) => ["pulse", "draft", month] as const,
  kpis: ["pulse", "applicable-kpis"] as const,
  values: ["pulse", "values"] as const,
  certifications: ["pulse", "certifications"] as const,
  projects: ["pulse", "projects"] as const,
  adminReviewers: ["pulse", "admin-reviewers"] as const,
  allProjects: ["pulse", "all-projects"] as const,
  managerOptions: ["pulse", "manager-options"] as const,
  managerTeam: ["pulse", "manager-team"] as const,
  discussion: (submissionId: number) => ["pulse", "discussion", submissionId] as const,
  cycles: ["pulse", "cycles"] as const,
  insights: (params: InsightsFilterParams) =>
    ["pulse", "insights", params.cycleKey ?? "", params.month ?? "", params.projectCode ?? "", params.managerId ?? null, params.managerType ?? ""] as const,
  candidates: (query: string) => ["pulse", "window-candidates", query] as const,
  scoring: ["pulse", "scoring"] as const,
};

/** How many months back the month picker reaches. */
export const PULSE_MONTHS_BACK = 12;

export const WINDOW_SCOPE_LABELS: Record<SubmissionCycleScope, string> = {
  GLOBAL: "Everyone",
  EMPLOYEE: "Employees",
  MANAGER: "Managers",
  PERSON: "Individual",
};

/** The one-line meaning of each window, shown on the Submission Portal. */
export const WINDOW_SCOPE_HINTS: Record<SubmissionCycleScope, string> = {
  GLOBAL: "Opens, schedules or closes Pulse for employees and managers together.",
  EMPLOYEE: "Employees only. Closing it closes Everyone and leaves managers as they are.",
  MANAGER: "Managers only: their own review and their team reviews. Closing it closes Everyone and leaves employees as they are.",
  PERSON: "Opens Pulse for one named employee for up to 24 hours, e.g. a late submission.",
};

/** Team reviews: the team list sits beside the review from Tailwind's xl (80rem) up; below it the review is underneath. */
export const PULSE_SIDE_BY_SIDE_QUERY = "(min-width: 80rem)";

/** The element picking a team member scrolls to when the review sits under the team list. */
export const REVIEW_WORKSPACE_ID = "pulse-review-workspace";

/** How often an open review's discussion is re-read, so the other managers' messages appear without a reload. */
export const PULSE_DISCUSSION_POLL_MS = 10_000;

/** Longest discussion message (matches the API's REVIEW_DISCUSSION_MESSAGE_MAX). */
export const PULSE_DISCUSSION_MESSAGE_MAX = 2000;

/** Longest comment the API accepts on a KPI, value or parameter (MAX_ITEM_COMMENT_LENGTH). */
export const MAX_ITEM_COMMENT_LENGTH_UI = 1000;
