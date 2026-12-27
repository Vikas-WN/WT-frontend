/** The shared draft behind the Leave and WFH request forms (dates are dd/mm/yyyy). */
export interface LeaveRequestFormState {
  request_from_date: string;
  request_to_date: string;
  request_type: string;
  comments: string;
  is_half_day: boolean;
  /** A multi-day leave can start and/or end on a half day (1.5, 2.5 ... days). */
  half_day_first?: boolean;
  half_day_last?: boolean;
  client_approval: boolean;
  /** The client-approval email already on the request (`s3://` reference) — kept when editing unless replaced. */
  reference_file_url?: string | null;
}

/** A yes/no prompt the Leave page shows before running a destructive action. */
export interface LeaveConfirmState {
  title: string;
  description?: string;
  confirmLabel: string;
  tone?: "default" | "danger";
  run: () => Promise<unknown> | void;
}
