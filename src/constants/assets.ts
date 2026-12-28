import type { SummaryTone } from "@/components/dashboard/ui/SummaryStrip";
import type { AssetStats, AssetStatus } from "@/types/asset";

/** The most the register asks for at once. Beyond this the list says how many it shows. */
export const ASSET_LIST_SIZE = 100;

export type AssetFreeStatus = Exclude<AssetStatus, "ASSIGNED">;

export const ASSET_COPY = {
  title: "Assets",
  description: "Laptops, phones and chargers the company owns, and who has them.",
  scan: "Scan tag",
  import: "Import CSV",
  importing: "Importing…",
  add: "Add asset",
  summary: "Filter by status",
  search: "Search tag, item or person",
  category: "Category",
  allCategories: "All categories",
  count: (shown: number, total: number) => (total > shown ? `${shown} of ${total} assets` : `${total} ${total === 1 ? "asset" : "assets"}`),
  retry: "Try again",
  loadFailed: "Couldn't load the assets",
  loadFailedHint: "Nothing was changed. Try again in a moment.",
  empty: "No assets yet",
  emptyHint: "Add the first one, or import a CSV file.",
  noMatches: "No assets match",
  noMatchesHint: "Try another word, status or category.",
  clearFilters: "Clear filters",
  columns: { tag: "Tag", item: "Item", category: "Category", status: "Status", holder: "With", actions: "Actions" },
  nobody: "Nobody",
  assign: "Assign",
  assignTag: (tag: string) => `Assign ${tag}`,
  return: "Return",
  returnTag: (tag: string) => `Return ${tag}`,
  more: (tag: string) => `More actions for ${tag}`,
  open: "Details and history",
  qr: "View QR code",
  edit: "Edit",
  delete: "Delete",
  noAccess: "Asset tracking is for the people who look after equipment",
  noAccessHint: "Your own equipment is on My assets.",
  noAccessNotice: "You don't have access to Asset Tracking.",
  myAssets: "Open My assets",
  notFound: "No asset matches that QR.",
  imported: "Assets imported.",
  importFailed: "Couldn't import the CSV.",
  deleteTitle: "Delete this asset?",
  deleteText: (tag: string) => `"${tag}" will be removed. This can't be undone.`,
  deleted: "Asset deleted.",
  deleteFailed: "Couldn't delete this asset.",
} as const;

export const ASSET_DETAIL_COPY = {
  brandModel: "Brand and model",
  serial: "Serial number",
  holder: "With",
  holderUnknown: "Holder unknown",
  notes: "Notes",
  history: "Who had it",
  historyFailed: "Couldn't load the history",
  neverAssigned: "Nobody has had it yet.",
  hasIt: "Has it now",
  returned: "Returned",
  assignedBy: (when: string, who: string) => `Given ${when} by ${who}`,
  returnedTo: (when: string, who: string | null) => (who ? `Returned ${when} to ${who}` : `Returned ${when}`),
  conditionOut: (text: string) => `Condition when given: ${text}`,
  conditionBack: (text: string) => `Condition when returned: ${text}`,
} as const;

export const ASSET_FORM_COPY = {
  addTitle: "Add asset",
  editTitle: (tag: string) => `Edit ${tag}`,
  tag: "Asset tag",
  tagExample: "LAP-0042",
  category: "Category",
  categoryExample: "Laptop, phone, charger, monitor…",
  brand: "Brand",
  model: "Model",
  serial: "Serial number",
  status: "Status",
  notes: "Notes",
  save: "Save changes",
  required: "Asset tag and category are required.",
  added: "Asset added.",
  updated: "Asset updated.",
  addFailed: "Couldn't add this asset.",
  updateFailed: "Couldn't update this asset.",
} as const;

export const ASSET_HANDOVER_COPY = {
  employee: "Who gets it",
  search: "Search by name, email or employee ID",
  results: "People found",
  change: "Change",
  condition: "Condition",
  conditionExample: "Good, minor scratches",
  notes: "Notes",
  pickSomeone: "Pick an employee.",
  assigning: "Assigning…",
  assigned: (name: string) => `Assigned to ${name}.`,
  assignFailed: "Couldn't assign this asset.",
  currentlyWith: (name: string) => `Currently with ${name}`,
  conditionBack: "Condition on return",
  conditionBackExample: "Good, screen cracked",
  nextStatus: "Set status to",
  returning: "Returning…",
  returned: "Asset returned.",
  returnFailed: "Couldn't return this asset.",
} as const;

export const MY_ASSETS_COPY = {
  title: "My assets",
  description: "The equipment you have from the company. Quote the tag when you ask for support.",
  refresh: "Refresh",
  list: "Equipment you have",
  count: (n: number) => `${n} ${n === 1 ? "item" : "items"}`,
  loadFailed: "We couldn't load your equipment",
  loadFailedHint: "Your equipment hasn't changed. Try again in a moment.",
  retry: "Try again",
  empty: "No equipment yet",
  emptyHint: "What the company gives you appears here.",
  withYou: "With you",
  unnamed: "Company equipment",
  noSerial: "Not recorded",
  columns: { item: "Item", tag: "Tag", serial: "Serial number", status: "Status", notes: "Notes" },
} as const;

/** The figures above the register. Each one filters the list below it. */
export const ASSET_SUMMARY: ReadonlyArray<{ value: AssetStatus | ""; label: string; tone: SummaryTone; count: (stats: AssetStats) => number }> = [
  { value: "", label: "All assets", tone: "default", count: (s) => s.total },
  { value: "AVAILABLE", label: "Available", tone: "default", count: (s) => s.available },
  { value: "ASSIGNED", label: "Assigned", tone: "default", count: (s) => s.assigned },
  { value: "IN_REPAIR", label: "In repair", tone: "default", count: (s) => s.in_repair },
  { value: "RETIRED", label: "Retired", tone: "default", count: (s) => s.retired },
  { value: "LOST", label: "Lost", tone: "danger", count: (s) => s.lost },
];

/** Statuses a person may set by hand. "Assigned" only comes from Assign and Return. */
export const ASSET_FREE_STATUS_OPTIONS: Array<{ value: AssetFreeStatus; label: string }> = [
  { value: "AVAILABLE", label: "Available" },
  { value: "IN_REPAIR", label: "In repair" },
  { value: "RETIRED", label: "Retired" },
  { value: "LOST", label: "Lost" },
];

export const ASSET_RETURN_STATUS_OPTIONS = ASSET_FREE_STATUS_OPTIONS.map((option) =>
  option.value === "AVAILABLE" ? { ...option, label: "Available (back on the shelf)" } : option,
);

/** What the status means for the next step, shown under the tag in the details. */
export const ASSET_STATUS_HINT: Record<AssetStatus, string> = {
  AVAILABLE: "Ready to assign.",
  ASSIGNED: "Return it before you assign it to someone else.",
  IN_REPAIR: "In repair. It can be assigned once it is available.",
  RETIRED: "Retired, so it can't be assigned.",
  LOST: "Marked as lost, so it can't be assigned.",
};
