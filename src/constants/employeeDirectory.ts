/** Copy and fixed lists for People (the employee directory). */
export const DIRECTORY_COPY = {
  title: "People",
  banner: {
    lead: "Building technology that drives",
    headline: "Innovation and Growth",
    company: "WebKnot",
    suffix: "Technologies",
  },
  description: "Find a person, check their role and status, and open their record.",
  restricted: "People is available to HR and admin users only.",
  back: "Back to dashboard",
  statsLabel: "People by status",
  search: "Search name, email, role…",
  searchLabel: "Search people",
  clearFilters: "Clear filters",
  loadFailed: "We couldn't load the list of people",
  loadFailedHint: "Check your connection and try again.",
  retry: "Try again",
  noResults: "No one matches",
  noResultsHint: "Try another name, or clear the search and filters.",
  empty: "No people yet",
  emptyHint: "People appear here once they are invited from Onboarding.",
  noRecord: "This person has no employee ID yet. Their record opens once onboarding is complete.",
  deleted: "Employee deleted successfully",
  deleteFailed: "Could not delete employee.",
  deleteSelf: "You cannot delete your own account.",
  copyFailed: "Could not copy to clipboard.",
  birthday: "Birthday today",
} as const;

export const directoryCountLabel = (count: number) => `${count} ${count === 1 ? "person" : "people"}`;

export type DirectoryStat = "online" | "active" | "invited" | "total";

export const DIRECTORY_STATS: ReadonlyArray<{ id: DirectoryStat; label: string }> = [
  { id: "total", label: "Everyone" },
  { id: "active", label: "Active" },
  { id: "invited", label: "Invited" },
  { id: "online", label: "Online now" },
];

export const DIRECTORY_COLUMNS = [
  { key: "name", label: "Employee", width: "min-w-[12rem]" },
  { key: "role", label: "Designation", width: "min-w-[11rem]" },
  { key: "department", label: "Department", width: "min-w-[8rem]" },
  { key: "portal_role", label: "Role", width: "min-w-[10.5rem]" },
  { key: "band", label: "Band", width: "min-w-[3.5rem]" },
  { key: "user_type", label: "User type", width: "min-w-[7.5rem]" },
  { key: "work_mode", label: "Mode", width: "min-w-[4.5rem]" },
  { key: "status", label: "Status", width: "min-w-[10rem]" },
] as const;

export const DIRECTORY_FILTER_LABELS = {
  department: { all: "All departments", name: "Department" },
  userType: { all: "All user types", name: "User type" },
  primarySkill: { all: "Any primary skill", name: "Primary skill" },
  secondarySkill: { all: "Any secondary skill", name: "Secondary skill" },
} as const;
