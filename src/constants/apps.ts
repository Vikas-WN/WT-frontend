export const APPS_COPY = {
  title: "Apps and keys",
  description: "Keys that let other applications read WebTrak data. Give each application its own.",
  create: "Create app",
  search: "Search by name or description",
  searchLabel: "Search apps",
  refresh: "Refresh apps",
  empty: "No apps yet",
  emptyHint: "Create an app to get its first key.",
  noMatch: "No app matches your search",
  clear: "Clear search",
  count: (total: number) => (total === 1 ? "1 app" : `${total} apps`),
  adminsOnly: "Apps and keys are open to admins only.",
  rotateTitle: (name: string) => `Make a new key for ${name}?`,
  rotateText: "The current key stops working straight away. Anything that uses it fails until it has the new key.",
  rotateConfirm: "Make a new key",
  active: "Active",
  revoked: "Revoked",
  back: "Apps and keys",
  edit: "Edit details",
  open: "Open",
  rotate: "Rotate key",
  revoke: "Revoke",
  more: (name: string) => `More actions for ${name}`,
  none: "None",
  rolesHint: "Endpoints check the caller's roles, so grant only what this key needs. The Admin role can't be given to a key.",
  reset: "Reset",
  saveRoles: "Save roles",
  saving: "Saving…",
} as const;

export const APPS_COLUMNS = ["Name", "Key", "Roles", "Status", "Last used", "Created", "Created by"] as const;

export const APP_TABS = [
  { value: "details", label: "Details" },
  { value: "roles", label: "Roles" },
  { value: "access", label: "Access" },
  { value: "sharing", label: "Sharing" },
] as const;
export type AppTab = (typeof APP_TABS)[number]["value"];
