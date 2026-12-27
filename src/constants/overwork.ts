import type { OverworkAction } from "@/types/overwork";

export const OVERWORK_QUERY_KEY = ["overwork-alerts"] as const;
/** The backend's limit on the note. */
export const OVERWORK_NOTE_MAX = 500;

/** Labels mirror the backend's app/domain/overwork_rules.py. */
export const OVERWORK_ACTIONS: ReadonlyArray<{ value: OverworkAction; label: string }> = [
  { value: "TALKED", label: "Talked to them" },
  { value: "REDUCED_WORK", label: "Reduced their work" },
  { value: "TIME_OFF", label: "Planned time off" },
  { value: "TEMPORARY", label: "A short-term push that is ending" },
  { value: "OTHER", label: "Something else" },
];

export const OVERWORK_COPY = {
  title: "Long weeks",
  description: (hours: number, weeks: number) =>
    `These people logged more than ${hours} hours in each of the last ${weeks} weeks. Check in with them, then say what you did.`,
  week: (date: string) => `Week of ${date}`,
  hours: (hours: number) => `${hours}h`,
  chart: (name: string) => `Hours ${name} logged each week`,
  manager: (name: string) => `Manager: ${name}`,
  noManager: "No manager set",
  escalated: "HR has been told",
  answer: "I've dealt with this",
  answerTitle: (name: string) => `What did you do about ${name}'s hours?`,
  answerDescription: "HR can see your answer. The person is not told.",
  action: "What did you do?",
  note: "Note (optional)",
  save: "Save",
  saving: "Saving…",
  saved: "Saved.",
  failed: "We couldn't save that. Please try again.",
  handled: "Dealt with recently",
  handledBy: (action: string, name: string, date: string) => `${action} · ${name}, ${date}`,
} as const;
