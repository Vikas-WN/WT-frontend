/** Copy for the read-only review summary (employee view of a submitted month). */
export const PULSE_SUMMARY_COPY = {
  columns: { kpi: "KPI", you: "You", manager: "Manager" },
  otherParameter: "Other",
  valuesHeading: "Webknot values",
  collapse: "Collapse",
  expand: "Expand",
  yourComment: "Your comment",
  managerComment: "Manager's comment",
  myOverallComment: "Your overall comment",
  managerOverallComment: "Manager's overall comment",
  managerPendingShort: "Not shared yet.",
  managerPending: "Visible once your manager sends the review to HR.",
  noReason: "No comment was added.",
  rated: (count: number, total: number) => `${count} of ${total} rated`,
} as const;
