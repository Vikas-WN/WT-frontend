import type { ClientAllocationState } from "@/types/clientPeople";

export const CLIENT_PEOPLE_QUERY_KEY = ["client-people"] as const;
/** The value of `?view=` on the page Clients. */
export const CLIENT_PEOPLE_VIEW = "people";
export const CLIENT_PEOPLE_PATH = `/dashboard/clients?view=${CLIENT_PEOPLE_VIEW}`;
export const CLIENTS_VIEWS = [
  { value: "companies", label: "Companies" },
  { value: CLIENT_PEOPLE_VIEW, label: "People" },
];
export const CLIENT_NAME_LIMIT = 120;

export const ALLOCATION_STATE: Record<ClientAllocationState, { label: string; tone: "success" | "neutral" | "info" }> = {
  NOW: { label: "Now", tone: "success" },
  LATER: { label: "Later", tone: "info" },
  ENDED: { label: "Ended", tone: "neutral" },
};

export const CLIENT_PEOPLE_COPY = {
  views: "Parts of this page",
  list: "People of clients",
  hint: "People of a client sign in with their own Google account and see only the spaces of projects they are allocated to here. They are not counted as staff.",
  add: "Invite someone",
  search: "Search by name, email or client",
  loadFailed: "The people of clients could not be loaded",
  retry: "Try again",
  empty: "Nobody has been invited yet",
  emptyHint: "Invite someone from a client, so that they can follow their project in its space.",
  noMatch: "Nobody matches",
  count: (count: number) => `${count} ${count === 1 ? "person" : "people"}`,
  person: "Person",
  client: "Client",
  projects: "Projects",
  noProjects: "Not allocated",
  lastSeen: "Last here",
  never: "Not signed in yet",
  status: "Account",
  on: "On",
  off: "Switched off",
  open: (name: string) => `Open ${name}`,
  failed: "That didn't work. Please try again.",
  saved: "Saved.",

  name: "Name",
  email: "Email of their Google account",
  emailHint: "Any address with a Google account behind it, but not one of our own.",
  pickClient: "Choose a client",
  project: "Project",
  pickProject: "Choose a project",
  noProjectsToPick: "This client has no other active project.",
  start: "First day",
  end: "Last day",
  endHint: "Leave the last day empty if it isn't known yet. Access ends with it.",
  invite: "Send the invitation by email now",
  send: "Invite",
  invited: "The account is ready.",
  invitedAgain: "The invitation is on its way.",
  inviteAgain: "Send the invitation again",

  allocations: "Projects",
  allocate: "Add a project",
  change: "Change the dates",
  save: "Save",
  cancel: "Cancel",
  until: (date: string) => `until ${date}`,
  from: (date: string) => `from ${date}`,
  openEnd: "until further notice",
  noSpace: "This project has no space yet, so there is nothing to see. A project manager creates it.",
  closedSpace: "The space is closed to clients. An administrator of the space opens it in its settings, under Client access.",
  toSpace: "Open the space",
  removeAllocation: "Take off",
  removeTitle: (name: string, project: string) => `Take ${name} off ${project}?`,
  removeHint: "They can't open its space any more, from this moment. What they wrote stays.",
  switchOff: "Switch off the account",
  switchOn: "Switch on the account",
  offTitle: (name: string) => `Switch off ${name}'s account?`,
  offHint: "They are signed out everywhere and can't sign in again until you switch it back on. What they wrote stays.",
  allocationLink: "Allocate people of a client",
} as const;
