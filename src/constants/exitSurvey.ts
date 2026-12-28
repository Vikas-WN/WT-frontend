export const EXIT_SURVEY_COPY = {
  title: "Exit survey",
  pageHint: "Your answers go to HR. Take your time; nothing is sent until you submit.",
  welcome: (name: string) => (name ? `Welcome, ${name}` : "Welcome"),
  resignation: "Resignation date",
  lastDay: "Last working day",
  daysLeft: "Days left",
  submit: "Submit exit survey",
  submitting: "Submitting…",
  progress: "Questions answered",
  specify: "Please specify",
  managersHint: "Enter your reporting manager name(s)",
  jump: "Select a question to go to it.",
  notServing: "The exit survey opens during your notice period",
  notServingHint: "You'll find it here once your last working day is set.",
  notYet: "Your exit survey will be available during your notice period.",
  thanks: "Thank you, your exit survey is in",
  thanksHint: "HR will review your answers. If something needs to change, you'll get a notification to send it again.",
  publicThanksHint: "Your answers have been recorded and HR will review them. You can close this page.",
  profileFailed: "We couldn't load your survey",
  questionsFailed: "We couldn't load the questions",
  failedHint: "Check your connection and try again.",
  retry: "Try again",
  login: "Go to sign in",
  submitFailed: "Unable to submit the exit survey. Please try again.",
  noAccess: "You can't open this page",
  noAccessHint: "Exit survey answers are available to HR and Admin only.",
  back: "Offboarding",
  backLabel: "Back to Offboarding",
  answers: "Answers",
  noAnswers: "No survey responses recorded",
  detailFailed: "We couldn't load this survey",
  detailMissing: "There is no survey here",
  detailMissingHint: "It may not have been sent in yet, or HR asked for it again.",
  completed: "Completed",
} as const;

export const missingAnswersLabel = (count: number) =>
  count === 1 ? "1 question needs your answer before you can submit" : `${count} questions need your answer before you can submit`;

type Blocker = { title: string; message: string; canRetry?: boolean };

/** What a person sees instead of the survey when their emailed link can't be used. Never the server's own words. */
export const EXIT_SURVEY_BLOCKERS = {
  notFound: { title: "Link not found", message: "This exit survey link is invalid or has been removed. Please contact HR to receive a new link." },
  expired: { title: "Link expired", message: "This exit survey link has expired or has already been used. Please contact HR to receive a new link." },
  denied: { title: "Access denied", message: "You do not have access to this exit survey. Open it from the secure link sent to your registered email." },
  submitted: { title: "Already submitted", message: "Your exit survey has already been submitted. Thank you!" },
  unknown: { title: "Something went wrong", message: "We couldn't load the exit survey. Please try again.", canRetry: true },
} satisfies Record<string, Blocker>;

/** The message for a status, or null when the person can simply try again. */
export function exitSurveyBlocker(status: number | undefined): Blocker | null {
  switch (status) {
    case 404:
      return EXIT_SURVEY_BLOCKERS.notFound;
    case 410:
      return EXIT_SURVEY_BLOCKERS.expired;
    case 401:
    case 403:
      return EXIT_SURVEY_BLOCKERS.denied;
    case 409:
      return EXIT_SURVEY_BLOCKERS.submitted;
    default:
      return null;
  }
}
