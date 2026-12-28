export const JOB_LIST_COPY = {
  count: (n: number) => `${n} ${n === 1 ? "opening" : "openings"}`,
  openPositions: "Open Positions",
  searchPlaceholder: "Search by title or job ID\u2026",
  loading: "Loading jobs\u2026",
  noResults: "No positions match your search.",
  previous: "Previous",
  next: "Next",
  referTitle: "Refer a Candidate",
} as const;
