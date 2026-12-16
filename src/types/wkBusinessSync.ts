/** GET/POST /project/wk-sync — the last WK Business → WebTrak sync of clients and projects. */
export interface WkBusinessSyncStatus {
  configured: boolean;
  /** When not configured: the server settings that are missing or off (names only). */
  missing_settings?: string[];
  /** null: never run yet */
  ok: boolean | null;
  /** dd/mm/yyyy HH:MM:SS */
  started_at: string | null;
  finished_at: string | null;
  trigger: "schedule" | "manual" | "startup" | string | null;
  clients_fetched: number;
  projects_fetched: number;
  projects_changed: number;
  clients_changed?: number;
  clients_deactivated?: number;
  projects_deactivated?: number;
  error: string | null;
  /** Didn't fail the run, e.g. removals skipped because WK returned too few rows. */
  warning?: string | null;
}
