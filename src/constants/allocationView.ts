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
  notAllowedTitle: "Not available",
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
  search: "Search project, client or code",
  refresh: "Refresh projects",
  count: (n: number) => plural(n, "project"),
  list: "Projects",
  figures: "Projects by status",
  all: "All projects",
  active: "Active",
  endingSoon: "Ending in 30 days",
  upcoming: "Upcoming",
  inactive: "Ended or inactive",
  type: "Project type",
  project: "Project",
  client: "Client",
  status: "Status",
  managers: "Managers",
  accountManager: "Account manager",
  deliveryManager: "Delivery manager",
  time: "Time left",
  openProject: (name: string) => `Open ${name}`,
  viewLabel: "Show projects as",
  untitled: "Untitled project",
  opportunity: "Opportunity",
  more: (n: number) => `+${n} more`,
  loading: "Loading projects",
  loadFailed: "The projects could not be loaded",
  noMatch: "No projects match",
  noMatchHint: "Try another name, type or status.",
  empty: "No projects yet",
  emptyHint: "They appear here once they are synced from WK Business.",
  clear: "Clear filters",
} as const;

export const PROJECT_VIEWS = [
  { value: "list", label: "List" },
  { value: "cards", label: "Cards" },
] as const;

export type ProjectView = (typeof PROJECT_VIEWS)[number]["value"];

export const ALLOCATE_COPY = {
  action: "Allocate employee",
  poolTitle: "Available now",
  poolDescription: "People with free time in the talent pool, the most free first.",
  search: "Search name or role",
  count: (n: number) => plural(n, "person", "people"),
  person: "Person",
  role: "Role",
  free: "Free",
  since: "Free from",
  actions: "Actions",
  poolAll: "Open the talent pool",
  poolEmpty: "Nobody has free time right now",
  poolEmptyHint: "People appear here when an allocation ends or is smaller than 100%.",
  noMatch: "Nobody matches your search",
  clear: "Clear search",
} as const;

export const LIST_COPY = {
  title: "Allocations by project",
  search: "Search project, person, role…",
  searchLabel: "Search allocations",
  count: (n: number) => plural(n, "project"),
  people: (n: number) => plural(n, "allocation"),
  nextEnd: (label: string) => `Next to end: ${label}`,
  noMatch: "No allocations match your search",
  noMatchHint: "Try a different search term.",
  clearSearch: "Clear search",
  noHistory: "No past allocations yet",
  empty: "No allocations yet",
  emptyHint: "Choose Allocate employee to add the first one.",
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
  current: "Now and next",
  past: "Past",
  nothing: "No project allocations.",
  loading: "Loading allocations",
} as const;

export const CAPACITY_COPY = {
  used: (percent: number) => `${percent}% on projects`,
  free: (percent: number) => `${percent}% free`,
  full: "Fully allocated",
  over: (percent: number) => `${percent}% over`,
} as const;

export const SUMMARY_LABEL = "Show only";

export const SUMMARY_FACTS: readonly { key: SummaryKey; label: string }[] = [
  { key: "onProjects", label: "On projects" },
  { key: "endingSoon", label: "Ending in 30 days" },
  { key: "inPool", label: "In the talent pool" },
];

export const TIMELINE_BAR_CLASS: Record<TimelineTone, string> = {
  quiet: "bg-wt-text-faint/40",
  calm: "bg-wt-brand",
  soon: "bg-wt-warning-solid",
  urgent: "bg-wt-danger-solid",
  upcoming: "bg-wt-brand",
};

export const TIMELINE_TEXT_CLASS: Record<TimelineTone, string> = {
  quiet: "text-wt-text-muted",
  calm: "text-wt-text",
  soon: "text-wt-warning",
  urgent: "text-wt-danger",
  upcoming: "text-wt-brand",
};
