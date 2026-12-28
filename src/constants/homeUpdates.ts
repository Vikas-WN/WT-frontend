/** Forms to fill, events and announcements on Home: one small query for all three. */
export const HOME_UPDATES = {
  /** How many of each kind to pull in. */
  perKind: 6,
  refreshMs: 60_000,
} as const;

export const HOME_UPDATES_QUERY_KEY = ["home", "updates"] as const;
