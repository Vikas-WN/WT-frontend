/** Query key for the last WK Business sync status. */
export const WK_BUSINESS_SYNC_QUERY_KEY = ["wk-business", "sync-status"] as const;

/** Re-read the status this often while the page is open (the sync itself runs every 15 minutes). */
export const WK_BUSINESS_SYNC_STATUS_POLL_MS = 60_000;

export const WK_BUSINESS_SYNC_COPY = {
  synced: (when: string, clients: number, projects: number) =>
    `Synced with WK Business at ${when} · ${clients} clients, ${projects} projects`,
  failed: (when: string) => `Last WK Business sync failed at ${when}. You're seeing the data WebTrak already had.`,
  never: "Not synced with WK Business yet. It runs every 15 minutes.",
  notConfigured: "WK Business sync is switched off on this server, so clients and projects may be out of date.",
  syncNow: "Sync now",
  syncing: "Syncing…",
  done: (clients: number, projects: number) => `Synced ${clients} clients and ${projects} projects from WK Business.`,
} as const;
