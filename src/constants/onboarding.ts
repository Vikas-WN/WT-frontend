import { DASHBOARD_ROUTES } from "@/constants/routes";

export type LifecycleStage = "onboard" | "verify" | "comply" | "offboard" | "exit";

/** From joining to leaving. A stage without a screen is shown but not linked. */
export const LIFECYCLE_STAGES: ReadonlyArray<{ id: LifecycleStage; label: string; href?: string }> = [
  { id: "onboard", label: "Onboard", href: DASHBOARD_ROUTES.employee },
  { id: "verify", label: "Verify" },
  { id: "comply", label: "Comply", href: DASHBOARD_ROUTES.compliance },
  { id: "offboard", label: "Offboard", href: DASHBOARD_ROUTES.offboarding },
  { id: "exit", label: "Exit insights", href: "/dashboard/exit-interview/submissions" },
];

export const LIFECYCLE_COPY = { label: "Employee lifecycle", soon: "Not available yet" } as const;

export const ONBOARDING_COPY = {
  title: "Onboarding",
  description: "Create a new hire, send the invite and follow it until they finish.",
  formLabel: "New hire",
  identity: "Identity",
  identityHint: "How they sign in and appear in WebTrak.",
  role: "Role and access",
  roleHint: "Employment type, portal role and where they sit.",
  work: "Work arrangement",
  workHint: "Where and how they work, and who they report to.",
  start: "Start date",
  startHint: "Interns also need the length of the internship.",
  idHint: "Letters and numbers only.",
  idError: "Special characters and spaces are not allowed in Employee ID.",
  /** Also decides the wording of the success and failure messages. */
  action: "Create And Invite Employee",
  submit: "Create and invite",
  submitting: "Creating…",
  readiness: "Ready to invite?",
  readinessProgress: "Required fields filled in",
  next: "What happens next",
  nextEmployee: "They get the invite and fill in their personal details themselves.",
  nextStaff: "This role skips self-service onboarding and is active as soon as you create it.",
  nextUnknown: "Employees fill in their personal details themselves. Managers and other staff roles are active straight away.",
  bandsFailed: "Could not load bands.",
  bandsEmpty: "No bands are set up yet, so a band can't be chosen.",
  designationsFailed: "Could not load designations for this band.",
} as const;

export const INVITED_COPY = {
  title: "Invited people",
  stripLabel: "Invites in this period",
  invited: "Invited",
  awaiting: "Waiting for the person",
  movedOn: "Moved on",
  search: "Search by name",
  searchLabel: "Search invited people by name",
  from: "From date",
  to: "To date",
  apply: "Apply dates",
  lastWeek: "Last 7 days",
  refresh: "Refresh list",
  loading: "Loading invited people",
  empty: "Nobody was invited in this period",
  emptyHint: "Choose a wider period, or create a new hire above.",
  noMatch: "No invited person matches your search",
  clearSearch: "Clear search",
  failed: "We couldn't load the invited people",
  failedHint: "Check your connection and try again.",
  retry: "Try again",
  resend: "Resend invite",
  resending: "Resending…",
  clearSelection: "Clear selection",
  selectAll: "Select everyone on this page who can get the invite again",
  resent: "Invitation has been resent successfully.",
  resendFailed: "Failed to resend onboarding invite.",
} as const;

export const invitedCountLabel = (count: number) => `${count} ${count === 1 ? "person" : "people"}`;
export const selectedCountLabel = (count: number) => `${count} selected`;

export const SELF_ONBOARDING_COPY = {
  title: "Welcome! Let's get you set up",
  description: "Fill this in once to open all of WebTrak. Your answers are kept while this tab stays open, but files have to be chosen again after a reload.",
  mascot: "Knot, the WebTrak mascot, waving hello",
  progress: "Your progress",
  about: "About you",
  aboutHint: "As on your ID, so HR can check it.",
  experience: "Experience",
  experienceHint: "Work before WebKnot, without internships.",
  skills: "Skills",
  skillsHint: "Choose from the list or add a new skill, then rate yourself.",
  personal: "Personal details",
  personalHint: "Optional. You can add these later on your profile.",
  documents: "Documents",
  documentsHint: "PDF or picture, up to 10 MB each.",
  earlierJob: "Papers from your last job",
  earlierJobHint: "Optional but recommended.",
  phoneDigits: "Alphabets and other characters are not allowed.",
  action: "Submit onboarding",
  submit: "Send to HR",
} as const;
