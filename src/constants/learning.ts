import { LEARNING_BASE } from "@/constants/learningNav";

export const TRAININGS_HREF = `${LEARNING_BASE}/trainings`;
export const trainingHref = (id: string) => `${TRAININGS_HREF}/${encodeURIComponent(id)}`;

export const TRAINING_STATUSES = ["DRAFT", "SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"] as const;
export const TRAINING_CATEGORIES = ["PROFESSIONAL", "TECHNICAL", "SOFT_SKILLS"];
export const TRAINING_TYPES = ["MANDATORY", "OPTIONAL", "HYBRID"];
export const SESSION_MODES = ["ONLINE", "OFFLINE", "HYBRID"];

export const LEARNING_COPY = {
  title: "Learning",
  trainings: "Trainings",
  hrDescription: "The trainings you run for others. Open one to manage its sessions, trainers, trainees, attendance and scores.",
  employeeDescription: "Your trainings, and the open ones you can join. Enroll to get the materials and see your marks.",
  newTraining: "New training",
  allTrainings: "All trainings",
  back: "Trainings",
  backEmployee: "Learning",
  noTrainings: "No trainings yet",
  noTrainingsHint: "Create the first training to start the library.",
  noMatch: "No trainings match",
  noMatchHint: "Try another name or status.",
  clearFilters: "Clear filters",
  loadFailed: "Couldn't load the trainings",
  retry: "Try again",
  mine: "My trainings",
  mineHint: "Trainings you are enrolled in, including the ones HR assigned to you.",
  mineEmpty: "You aren't enrolled in any training yet. Enroll in one below.",
  mineFailed: "Couldn't load your trainings",
  open: "Open trainings",
  openHint: "Optional and hybrid trainings that are scheduled. Anyone can join. Mandatory ones show up only once HR assigns you.",
  openEmpty: "No open trainings right now. New ones show up here once HR schedules them.",
  onNotice: "You're serving your notice period, so you can't enroll in new trainings. Trainings already assigned to you are unaffected.",
  enroll: "Enroll",
  enrolling: "Enrolling…",
  enrolled: "Enrolled",
} as const;

export const SCORE_SHEET_COPY = {
  unchanged: "Nothing changed yet. Enter a score first.",
  missing: (names: string[]) => `Enter a score from 0 to 100 for ${names.join(", ")}.`,
} as const;

export const TRAINING_DETAIL_COPY = {
  notFound: "This training isn't available",
  sections: "Training sections",
  refresh: "Refresh",
  noAnalytics: "No figures for this training yet.",
  details: "Details",
  sessions: { add: "Add session", create: "Create session", empty: "No sessions yet." },
  trainers: { label: "Add a trainer", assign: "Assign", empty: "No trainers yet", emptyHint: "Choose someone above to assign them." },
  trainees: { add: "Add trainees", hint: "They are added and notified.", empty: "No trainees yet", emptyHint: "Add people, departments or projects." },
  materials: { add: "Upload material", upload: "Upload", empty: "No materials yet." },
  assessments: { add: "Upload assessment", upload: "Upload", empty: "No assessments yet." },
} as const;
