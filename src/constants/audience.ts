import type { AudienceScope } from "@/types/audience";

export const AUDIENCE_SCOPE_COPY: Record<AudienceScope, { label: string; description: string }> = {
  ALL: { label: "Everyone", description: "All active employees" },
  DEPARTMENT: { label: "Departments", description: "Everyone in the departments you pick" },
  PROJECT: { label: "Projects", description: "People currently allocated to the projects you pick" },
  TEAM: { label: "My team", description: "Everyone who reports to you" },
  USERS: { label: "Specific people", description: "Choose individual people" },
};

export const AUDIENCE_COPY = {
  sendTo: "Send to",
  departmentsLabel: "Departments",
  projectsLabel: "Projects",
  peopleLabel: "People",
  searchPlaceholder: "Search…",
  nothingFound: "No matches",
  selected: "selected",
  loading: "Loading who you can send to…",
  error: "Couldn't load your audience options.",
  chooseOne: "Choose at least one.",
} as const;

/** Shared by the announcements, events and forms lists. */
export const SENT_LIST_COPY = {
  loadFailed: "Couldn't load the list",
  loadFailedHint: "Nothing was changed. Try again in a moment.",
  retry: "Try again",
} as const;

/** The "Who is this training for?" section of Create training and the Trainees page. */
export const TRAINING_AUDIENCE_COPY = {
  heading: "Who is this training for?",
  assignNow: "Assign people now — they're added as trainees and notified",
  assignLater: "The training is created without trainees. Add them any time from Trainees.",
  incomplete: "Choose who this training is for, or untick “Assign people now”.",
  create: "Create",
  creating: "Creating…",
  createAndAssign: (summary: string) => `Create & assign to ${summary}`,
  addHeading: "Add trainees",
  add: (summary: string) => `Add ${summary}`,
  adding: "Adding…",
  added: (count: number) =>
    count === 0 ? "Everyone in that group is already a trainee." : `Added ${count} trainee${count === 1 ? "" : "s"}.`,
} as const;

/** One line describing an audience: "Everyone", "2 departments", "5 people"… */
export function describeAudience(scope: AudienceScope, counts: { departments: number; projects: number; users: number }): string {
  switch (scope) {
    case "ALL":
      return "Everyone";
    case "TEAM":
      return "My team";
    case "DEPARTMENT":
      return `${counts.departments} department${counts.departments === 1 ? "" : "s"}`;
    case "PROJECT":
      return `${counts.projects} project${counts.projects === 1 ? "" : "s"}`;
    case "USERS":
      return `${counts.users} ${counts.users === 1 ? "person" : "people"}`;
  }
}
