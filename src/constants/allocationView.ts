import type { SummaryKey, TimelineTone } from "@/utils/allocationTimeline";

export const ALLOCATION_TABS = [
  { value: "project", label: "Projects" },
  { value: "allocate", label: "Project allocation" },
  { value: "people", label: "People allocations" },
  { value: "list", label: "Allocation list" },
] as const;

export type AllocationTab = (typeof ALLOCATION_TABS)[number]["value"];

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const ALLOCATION_COPY = {
  pageTitle: "Projects & capacity",
  pageDescription: "A clear view of your projects, people, and the work ahead.",
  tabsLabel: "Allocation views",
  notAllowed: "Allocation management is available to HR and Admin.",
  open: (name: string) => `See all of ${name}'s allocations`,
  edit: (name: string) => `Edit ${name}'s allocation`,
  deallocate: (name: string) => `Deallocate ${name}`,
  allocate: "Allocate",
  superseded: "Superseded by a newer row; edit that one",
  noRole: "No role",
  noDates: "No dates",
  noEnd: "open",
  sort: "Sort by",
  retry: "Try again",
  loadFailed: "The allocations could not be loaded",
  loadFailedHint: "Check your connection, then try again.",
} as const;

export const PROJECTS_COPY = {
  search: "Search projects by name",
  hint: "Synced from WK Business. Open a project to see its people and dates.",
  refresh: "Refresh projects",
  count: (n: number) => plural(n, "project"),
  active: "Active",
  ended: "Ended",
  upcoming: "Upcoming",
  untitled: "Untitled project",
  opportunity: "Opportunity",
  more: (n: number) => `+${n} more`,
  loading: "Loading projects",
  noMatch: "No projects match current filters",
  noMatchHint: "Try another name or type.",
  empty: "No projects yet",
  emptyHint: "They appear here once they are synced from WK Business.",
  clear: "Clear filters",
} as const;

export const PROJECT_SORT_CHOICES = [
  { value: "name_asc", label: "Name, A to Z" },
  { value: "name_desc", label: "Name, Z to A" },
];

export const ALLOCATE_COPY = {
  title: "Put someone on a project",
  description: "Three short steps. You can go back at any point before you save.",
  action: "Allocate employee",
  steps: [
    { title: "Pick the person", hint: "See what they are working on now" },
    { title: "Choose the project", hint: "And how much time is still free" },
    { title: "Set the details", hint: "Role, share, type, status and dates" },
  ],
  poolTitle: "Available now",
  poolDescription: "People with free time in the talent pool. Choose one to start with them.",

  poolFree: (percent: number) => `${percent}% free`,
  poolAll: "See the talent pool",
  poolEmpty: "Nobody has free time right now.",
  poolShown: 6,
} as const;

export const LIST_COPY = {
  title: "By project",
  search: "Search project, employee, role, type, billing…",
  searchLabel: "Search allocations",
  count: (n: number) => plural(n, "project"),
  people: (n: number) => plural(n, "allocation"),
  nextEnd: (label: string) => `Next to end: ${label}`,
  noMatch: "No allocations match your search",
  noMatchHint: "Try a different search term.",
  empty: "No allocations yet",
  emptyHint: "Create one under Project allocation.",
} as const;

/** Within a project; the projects themselves are always A to Z. */
export const LIST_SORT_CHOICES = [
  { value: "project_end_asc", label: "Ending soonest" },
  { value: "allocation_type_asc", label: "Allocation type, A to Z" },
  { value: "allocation_type_desc", label: "Allocation type, Z to A" },
  { value: "billing_status_asc", label: "Billing status, A to Z" },
  { value: "billing_status_desc", label: "Billing status, Z to A" },
];

export const FORECAST_COPY = {
  title: "Ending soon",
  description: (days: number) => `Allocations that end in the next ${plural(days, "day")}.`,
  within: "Ending within",
  days: "days",
  inputLabel: "Allocations ending within days",
  empty: (days: number) => `Nobody's allocation ends in the next ${plural(days, "day")}.`,
  failed: "The forecast could not be loaded.",
  sortLabel: "Sort the forecast",
} as const;

export const FORECAST_SORT_CHOICES = [
  { value: "end_asc", label: "Ending soonest" },
  { value: "employee_asc", label: "Employee, A to Z" },
  { value: "employee_desc", label: "Employee, Z to A" },
  { value: "project_asc", label: "Project, A to Z" },
  { value: "project_desc", label: "Project, Z to A" },
];

export const FORECAST_PRESETS = [30, 60, 90] as const;

export const PERSON_COPY = {
  onProjects: "on projects",
  free: (percent: number) => (percent > 0 ? `${percent}% free` : "Fully allocated"),
  current: "Now and next",
  past: "Past",
  nothing: "No project allocations.",
  close: "Close",
  loading: "Loading allocations",
} as const;

export const SUMMARY_LABEL = "Show only";

export const SUMMARY_FACTS: readonly { key: SummaryKey; label: string }[] = [
  { key: "onProjects", label: "On projects" },
  { key: "endingSoon", label: "Ending in 30 days" },
  { key: "inPool", label: "In the talent pool" },
];

export const TIMELINE_BAR_CLASS: Record<TimelineTone, string> = {
  quiet: "bg-wt-text-faint/40",
  calm: "bg-[var(--wt-brand)]",
  soon: "bg-amber-500",
  urgent: "bg-rose-500",
  upcoming: "bg-[var(--wt-brand)]",
};

export const TIMELINE_TEXT_CLASS: Record<TimelineTone, string> = {
  quiet: "text-wt-text-muted",
  calm: "text-wt-text",
  soon: "text-amber-800 dark:text-amber-300",
  urgent: "text-rose-700 dark:text-rose-300",
  upcoming: "text-[var(--wt-brand)]",
};
