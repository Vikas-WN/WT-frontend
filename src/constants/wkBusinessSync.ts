/** Query key for the last WK Business sync status. */
export const WK_BUSINESS_SYNC_QUERY_KEY = ["wk-business", "sync-status"] as const;

/** Re-read the status this often while the page is open (the sync itself checks WK Business every minute). */
export const WK_BUSINESS_SYNC_STATUS_POLL_MS = 60_000;

export const WK_BUSINESS_SYNC_COPY = {
  synced: (when: string, clients: number, projects: number) =>
    `Synced with WK Business ${when}: ${clients} clients, ${projects} projects.`,
  failed: (when: string) => `The last WK Business sync failed (${when}). This list may be out of date.`,
  never: "Not synced with WK Business yet. WebTrak checks it every minute.",
  notConfigured: "WK Business sync is off, so this list may be out of date.",
  missingSettings: (names: string) => `Set on the server and restart the backend: ${names}.`,
  details: "Details",
  hideDetails: "Hide details",
  syncNow: "Sync now",
  syncing: "Syncing…",
  done: (clients: number, projects: number) => `Synced ${clients} clients and ${projects} projects from WK Business.`,
} as const;
