export type ExpenseScope = "mine" | "team" | "finance";
export type ExpenseStatus = "PENDING_MANAGER" | "PENDING_FINANCE" | "PAID" | "REJECTED" | "WITHDRAWN";
export type ExpenseAction = "edit" | "withdraw" | "approve" | "reject" | "pay";
export type ExpenseEventAction = "SUBMITTED" | "CHANGED" | "RESUBMITTED" | "APPROVED" | "REJECTED" | "PAID" | "WITHDRAWN";

export interface ExpenseMeta {
  categories: Array<{ value: string; label: string }>;
  /** Who will approve this person's claims; null when nobody is set up, and then nothing can be claimed. */
  manager_name: string | null;
  max_age_days: number;
  max_items: number;
  /** Somebody's claims come to this person for approval. */
  has_team: boolean;
}

export interface ExpenseReceipt {
  receipt_ref: string;
  receipt_name: string;
}

/** Amounts travel as decimal text ("450.50"), so no paisa is lost to rounding. Dates are dd/mm/yyyy. */
export interface ExpenseItemInput extends ExpenseReceipt {
  expense_date: string;
  category: string;
  description: string;
  amount: string;
}

export interface ExpenseClaimInput {
  title: string;
  note: string | null;
  items: ExpenseItemInput[];
}

export interface ExpenseItem extends Omit<ExpenseItemInput, "receipt_ref"> {
  id: number;
  category_label: string;
  /** Only the claimant gets it, to send the claim again. */
  receipt_ref: string | null;
  possible_duplicate: boolean;
}

export interface ExpenseEvent {
  action: ExpenseEventAction;
  actor_name: string;
  comment: string | null;
  at: string;
}

export interface ExpenseClaimSummary {
  id: number;
  title: string;
  status: ExpenseStatus;
  total: string;
  item_count: number;
  claimant_name: string;
  claimant_emp_id: string | null;
  manager_name: string;
  submitted_at: string;
  paid_on: string | null;
}

export interface ExpenseClaim extends ExpenseClaimSummary {
  note: string | null;
  payment_reference: string | null;
  items: ExpenseItem[];
  events: ExpenseEvent[];
  can: ExpenseAction[];
}

export interface ExpenseClaimPage {
  total: number;
  items: ExpenseClaimSummary[];
}

export interface ExpenseListParams {
  scope: ExpenseScope;
  status: string;
  q: string;
  page: number;
}

export interface ExpensePayment {
  payment_reference: string;
  paid_on: string;
}

export interface ExpenseExportParams {
  from: string;
  to: string;
  status: string;
}

/** What approving, sending back, paying or withdrawing sends. */
export type ExpenseDecision =
  | { action: "approve" }
  | { action: "withdraw" }
  | { action: "reject"; reason: string }
  | ({ action: "pay" } & ExpensePayment);
