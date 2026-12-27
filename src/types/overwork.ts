export type OverworkAction = "TALKED" | "REDUCED_WORK" | "TIME_OFF" | "TEMPORARY" | "OTHER";

export interface OverworkAlert {
  id: number;
  employee_name: string;
  employee_email: string;
  manager_name: string | null;
  /** Oldest first. `week_start` is a Monday, dd/mm/yyyy. */
  weeks: Array<{ week_start: string; hours: number }>;
  limit_hours: number;
  status: "open" | "done";
  /** Nobody answered in time (or there is no manager), so HR was told too. */
  escalated: boolean;
  action_label: string | null;
  note: string | null;
  acknowledged_by: string | null;
  acknowledged_at: string | null;
  created_at: string;
}

export interface OverworkAnswer {
  action: OverworkAction;
  note: string | null;
}
