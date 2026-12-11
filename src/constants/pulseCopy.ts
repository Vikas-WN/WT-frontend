/** "Asha" from "Asha Rao"; the whole name when it has no space (or a "Name | Org" suffix). */
function firstName(name: string): string {
  return name.split("|")[0].trim().split(/\s+/)[0] || name;
}

/** User-facing copy for the Pulse review flow. */
export const PULSE_COPY = {
  managerQueueIntro:
    "Self-reviews routed to you. Every manager the employee chose sees the same review: ratings you enter appear for the others, and the first manager to submit sends it to HR for final approval.",
  managerFinalConfirmTitle: "Submit this review to HR?",
  managerFinalConfirmBody:
    "HR or Admin gives the final approval, which sets the score and locks the review. The other managers are told it's done. If HR sends it back to you, you can resubmit it or send it on to the employee.",
  managerFinalConfirmLabel: "Submit to HR",
  managerSubmitLabel: "Submit to HR",
  /** Button that returns the self review to the employee to redo, e.g. "Send back to Asha". */
  managerSendBackLabel: (employeeName: string) => `Send back to ${firstName(employeeName)}`,
  managerSubmittedToast: "Review submitted to HR for approval.",
  managerRejectedToast: "Sent back to the employee to redo. It comes back to you once they resubmit.",
  sharedDraftHint: "Ratings and comments are shared live with the other managers reviewing this.",
  decidedByPrefix: "Already decided",
  reviewerFieldLabel: "Reviewer (HR or Admin)",
  reviewerPlaceholder: "Select an HR or Admin reviewer",
  reviewerEmpty: "No HR or Admin reviewers available",
  reviewerSelected: "Reviewer selected",
  reviewerIntro: "As a manager, HR or Admin you choose who reviews your own submission.",
  noProjectManager: "No project manager on record",
  projectsIntro: (max: number) =>
    `Pick 1 to ${max}, then choose which of their managers review you. They're told together, talk it over, and one of them sends the final review.`,
  projectsIntroAllProjects: (max: number) =>
    `Search every active project and pick 1 to ${max}. Then choose the managers who review you — they're told together, talk it over, and one of them sends the final review.`,
  projectsFieldLabel: "Projects you worked on",
  projectsPlaceholder: "Search projects by name or code",
  projectsNoMatch: "No active project matches.",
  reviewersChooseHint: "Projects don't come with fixed managers — choose who saw your work this month. Pick at least one.",
  reviewersPlaceholder: "Search managers by name",
  reviewersNoMatch: "No manager matches.",
  reviewersChosen: (count: number) => (count === 1 ? "1 chosen" : `${count} chosen`),
  projectManagersMeta: (names: string) => `Managers: ${names}`,
  reviewersTitle: "Who reviews you",
  reviewersHint: "Everyone is ticked to start. Untick anyone who didn't see your work this month. Pick at least one.",
  reviewerManagesMeta: (projects: string) => `Manages ${projects}`,
  reviewersNone: "Pick at least one manager to review you.",
  /** LoadFailed's "Couldn't load …" when the managers to choose from didn't load. */
  reviewersLoadFailed: "the managers you can choose",
  goesToManagers: (count: number) =>
    count > 1 ? ", together. They talk it over and one of them sends the final review." : ", who sends the final review.",
  parameterCommentTitle: (parameter: string) => `Overall comment · ${parameter}`,
  parameterCommentHint: "Sum up this parameter for the month in a sentence or two — on top of each KPI's reason.",
  parameterCommentPlaceholder: (parameter: string) => `Your overall view of ${parameter} this month (at least 20 characters)`,
  parameterCommentEmployeeLabel: (firstName: string) => `${firstName}'s overall comment`,
  parameterCommentEmployeeNone: "No overall comment.",
  parameterCommentDone: "Done",
  parameterCommentMore: (n: number) => `${n} more characters`,
  discussionTab: "Discussion",
  discussionPrivacy: "Only the managers reviewing this and HR can see the discussion — never the employee.",
  discussionEmpty: "No messages yet. Say where you agree or differ before one of you sends the final review.",
  discussionPlaceholder: "Write to the other managers… (Ctrl+Enter to send)",
  discussionSend: "Send",
  discussionSending: "Sending…",
  discussionClosed: "This review has been decided, so the discussion is closed. It stays here as the record.",
  discussionYou: "You",
  checklistTitle: "What's left",
  checklistDone: "Everything is filled in",
  rowCommentPlaceholder: "Why this rating? Give a specific example (required)",
  rowOptionalCommentPlaceholder: "Add an example if you like (optional)",
  managerRowCommentPlaceholder: "Your reason for this rating (required)",
  rowNeedsComment: "Add a comment of at least 50 characters to complete this one.",
  rowNeedsRating: "Choose a level to complete this one.",
} as const;

/** Roles whose own self-review goes to a chosen HR/Admin rather than to project managers. */
export const PULSE_REVIEWER_PICKER_ROLES = [
  "ROLE_MANAGER",
  "ROLE_DM",
  "ROLE_AM",
  "ROLE_HR",
  "ROLE_ADMIN",
] as const;
