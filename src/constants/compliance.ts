import type { ComplianceCategory } from "@/services/hrms.service";

export const COMPLIANCE_COPY = {
  title: "Compliance",
  description: "Who is missing something, so it is sorted out before it is needed.",
  noAccessTitle: "You can't open this page",
  noAccess: "Compliance is available to HR and Admin only.",
  back: "Go to my profile",
  stripLabel: "What is missing",
  total: "People with something missing",
  search: "Search name, email or ID",
  searchLabel: "Search the people with something missing",
  refresh: "Refresh list",
  failed: "We couldn't load the list",
  failedHint: "Check your connection and try again.",
  retry: "Try again",
  noMatch: "Nobody matches your search",
  clearSearch: "Clear search",
  clear: "Nothing needs attention",
  person: "Person",
  status: "Status",
  missing: "Missing",
  lastDay: "Last working day",
} as const;

export const COMPLIANCE_CATEGORIES: ReadonlyArray<{ id: ComplianceCategory; label: string; empty: string }> = [
  { id: "missing_documents", label: "Documents", empty: "All active employees have their documents on file." },
  { id: "missing_personal_info", label: "Personal details", empty: "Nobody has a gap in their personal details." },
  { id: "exit_survey_pending", label: "Exit survey", empty: "Everyone who is leaving has sent their survey." },
];

export const peopleCountLabel = (count: number) => `${count} ${count === 1 ? "person" : "people"}`;
