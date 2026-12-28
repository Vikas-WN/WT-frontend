import type { BADGE_TONE } from "@/components/dashboard/ui/badgeTones";
import { formatApiDateDisplay } from "@/utils/apiDate";
import type { ExpenseClaimSummary, ExpenseDecision, ExpenseEventAction, ExpenseListParams, ExpenseScope, ExpenseStatus } from "@/types/expense";

export const EXPENSES_PATH = "/dashboard/expenses";
export const EXPENSE_PAGE_SIZE = 20;

/** Limits mirror the backend's app/schemas/expense.py and app/domain/expense_rules.py. */
export const EXPENSE_LIMITS = { title: 120, note: 1000, description: 300, reason: 500, reference: 120 } as const;
export const RECEIPT_ACCEPT = ".png,.jpg,.jpeg,.webp,.pdf";
export const RECEIPT_MAX_BYTES = 5 * 1024 * 1024;
export const RECEIPT_TIMEOUT_MS = 120_000;

export const EXPENSE_QUERY_KEYS = {
  all: ["expenses"] as const,
  meta: ["expenses", "meta"] as const,
  list: (params: ExpenseListParams) => ["expenses", "list", params] as const,
  detail: (id: number) => ["expenses", "detail", id] as const,
};

type Tone = keyof typeof BADGE_TONE;

export const EXPENSE_STATUS: Record<ExpenseStatus, { label: string; tone: Tone }> = {
  PENDING_MANAGER: { label: "With manager", tone: "warning" },
  PENDING_FINANCE: { label: "With Finance", tone: "info" },
  PAID: { label: "Paid", tone: "success" },
  REJECTED: { label: "Sent back", tone: "danger" },
  WITHDRAWN: { label: "Withdrawn", tone: "neutral" },
};

/** The filter's "no filter" choice: the dropdown treats an empty value as "nothing picked". */
export const ANY_EXPENSE_STATUS = "ANY";

export const EXPENSE_STATUS_OPTIONS = [
  { value: ANY_EXPENSE_STATUS, label: "All statuses" },
  ...Object.entries(EXPENSE_STATUS).map(([value, { label }]) => ({ value, label })),
];

export const EXPENSE_SCOPE_LABEL: Record<ExpenseScope, string> = {
  mine: "My claims",
  team: "Team approvals",
  finance: "Finance",
};

/** Each tab opens on what is waiting for that person; their own list shows everything. */
export const EXPENSE_DEFAULT_STATUS: Record<ExpenseScope, string> = {
  mine: ANY_EXPENSE_STATUS,
  team: "PENDING_MANAGER",
  finance: "PENDING_FINANCE",
};

/** What an approver's inbox is waiting for; your own claims wait for someone else. */
export const EXPENSE_WAITING_STATUS: Record<ExpenseScope, ExpenseStatus | null> = {
  mine: null,
  team: "PENDING_MANAGER",
  finance: "PENDING_FINANCE",
};

/** What happens next with a claim of your own, in a few words. */
export function expenseNextStep(claim: ExpenseClaimSummary): string {
  switch (claim.status) {
    case "PENDING_MANAGER":
      return `${claim.manager_name} approves it`;
    case "PENDING_FINANCE":
      return "Finance pays it";
    case "REJECTED":
      return "Change it and send it again";
    case "PAID":
      return claim.paid_on ? `Paid on ${formatApiDateDisplay(claim.paid_on)}` : "Nothing, it is paid";
    default:
      return "Nothing, you withdrew it";
  }
}

export const EXPENSE_EMPTY: Record<ExpenseScope, { title: string; description: string }> = {
  mine: { title: "No claims here", description: "Paid for something for work? Start a claim and attach the receipt." },
  team: { title: "Nothing waiting for you", description: "Claims from your team appear here as soon as they are sent." },
  finance: { title: "Nothing to pay", description: "Claims appear here once a manager has approved them." },
};

export const EXPENSE_EVENT_LABEL: Record<ExpenseEventAction, string> = {
  SUBMITTED: "Sent for approval",
  CHANGED: "Changed",
  RESUBMITTED: "Sent again",
  APPROVED: "Approved",
  REJECTED: "Sent back",
  PAID: "Paid",
  WITHDRAWN: "Withdrawn",
};

export const EXPENSE_EVENT_TONE: Record<ExpenseEventAction, "default" | "success" | "danger" | "info"> = {
  SUBMITTED: "info",
  CHANGED: "default",
  RESUBMITTED: "info",
  APPROVED: "success",
  REJECTED: "danger",
  PAID: "success",
  WITHDRAWN: "default",
};

export const EXPENSE_DONE: Record<ExpenseDecision["action"], string> = {
  approve: "Approved. Finance has been told.",
  reject: "Sent back with your reason.",
  pay: "Payment recorded. They have been told.",
  withdraw: "Claim withdrawn.",
};

export const EXPENSE_COPY = {
  title: "Expenses",
  description: "Claim back what you spent for work. Your manager approves it, then Finance pays it.",
  newClaim: "New claim",
  search: "Search claims",
  tabs: "Expense views",
  status: "Status",
  refresh: "Refresh claims",
  loadFailed: "We couldn't load the claims.",
  retry: "Try again",
  export: "Export",
  columns: { claim: "Claim", person: "From", manager: "Manager", sent: "Sent", total: "Amount", status: "Status", next: "Next step", receipts: "Receipts", decide: "Decide" },
  review: "Review",
  reviewClaim: (title: string) => `Review ${title}`,
  sentOn: (date: string) => `Sent ${date}`,
  count: (n: number) => (n === 1 ? "1 claim" : `${n} claims`),
  noMatches: "No claims match",
  noMatchesHint: "Try another word or status.",
  clearFilters: "Clear filters",
  itemCount: (n: number) => (n === 1 ? "1 receipt" : `${n} receipts`),
} as const;

export const EXPENSE_FORM_COPY = {
  newTitle: "New expense claim",
  editTitle: "Change your claim",
  approver: (name: string) => `${name} will approve it, then Finance will pay it.`,
  noManager: "You have no manager in WebTrak, so nobody can approve a claim. Ask HR to set your reporting manager.",
  claimTitle: "What is this claim for?",
  claimTitlePlaceholder: "Client visit to Mumbai",
  note: "Note for your manager (optional)",
  item: (n: number) => `Expense ${n}`,
  removeItem: "Remove",
  addItem: "Add another expense",
  date: "Date",
  category: "Category",
  categoryPlaceholder: "Choose a category",
  amount: "Amount (₹)",
  itemDescription: "Description",
  itemDescriptionPlaceholder: "Cab from the airport",
  receipt: "Receipt",
  uploading: "Uploading the receipt…",
  total: "Total",
  send: "Send for approval",
  resend: "Send again",
  sending: "Sending…",
  sent: "Claim sent to your manager.",
  receiptFailed: "We couldn't upload that receipt. Please try again.",
  saveFailed: "We couldn't send the claim. Please try again.",
  discardTitle: "Discard this claim?",
  discardDescription: "What you have filled in will be lost.",
  discard: "Discard",
  keepEditing: "Keep editing",
  needTitle: "Say what the claim is for.",
  needDate: "Choose the date.",
  dateRange: (days: number) => `Use a date in the last ${days} days.`,
  needCategory: "Choose a category.",
  needDescription: "Describe the expense.",
  needAmount: "Enter an amount like 450 or 450.50, up to 5,00,000.",
  needReceipt: "Attach the receipt.",
} as const;

export const EXPENSE_DETAIL_COPY = {
  loading: "Loading claim…",
  claim: "Expense claim",
  close: "Close",
  back: "Back",
  working: "Please wait…",
  from: "From",
  manager: "Manager",
  total: "Total",
  note: "Note",
  payment: "Payment reference",
  paidOn: "Paid on",
  expenses: "Expenses",
  history: "History",
  openReceipt: (name: string) => `Open ${name}`,
  duplicate: "Possible duplicate",
  duplicateHint: "This person has another claim with the same date and amount. Check both receipts.",
  approve: "Approve",
  reject: "Send back",
  pay: "Record payment",
  edit: "Edit claim",
  withdraw: "Withdraw",
  confirmWithdraw: "Withdraw claim",
  withdrawHint: "Your manager will no longer see it as waiting. You can always start a new claim.",
  reason: "Why are you sending it back?",
  reasonPlaceholder: "The hotel bill is missing",
  reference: "Payment reference",
  referencePlaceholder: "Bank transfer reference",
  payHint: "Pay it through your bank first. This only records the payment and tells the person.",
  failed: "We couldn't save that. Please try again.",
  gone: "This claim is not available to you, or it no longer exists.",
} as const;

export const EXPENSE_EXPORT_COPY = {
  title: "Export claims",
  description: "An Excel file with one row per expense, by the date the claim was sent.",
  from: "From",
  to: "To",
  submit: "Download",
  working: "Preparing…",
  failed: "We couldn't prepare the file. Please try again.",
  filename: "expense-claims.xlsx",
} as const;
