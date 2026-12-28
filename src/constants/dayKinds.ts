/**
 * How a kind of day looks on every calendar: time logs, team time, who's out and holidays. One look per kind, always
 * next to its name. Status colours (approved, waiting, draft, rejected) are kept for what happened to a request.
 */
export const DAY_KIND = {
  holiday: { chip: "bg-wt-accent-soft text-wt-accent", dot: "bg-wt-accent" },
  optionalHoliday: { chip: "border border-dashed border-wt-accent text-wt-accent", dot: "border border-wt-accent" },
  leave: { chip: "bg-wt-info-soft text-wt-info", dot: "bg-wt-info-solid" },
  wfh: { chip: "bg-wt-surface-3 text-wt-text-muted", dot: "bg-wt-text-faint" },
} as const;
