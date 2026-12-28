import type { CelebrationPostKind, CelebrationPostStatus } from "@/types/celebrationPosts";

export const CELEBRATION_QUERY_KEYS = {
  all: ["celebration-posts"] as const,
  upcoming: ["celebration-posts", "upcoming"] as const,
  channels: ["celebration-posts", "channels"] as const,
};

export const CELEBRATION_HR_ROLES = ["ROLE_HR", "ROLE_ADMIN"];
/** Mirrors MAX_WORDS in the backend's app/domain/celebration_posts.py. */
export const CELEBRATION_MAX_WORDS = 1000;

export const CELEBRATION_KIND: Record<CelebrationPostKind, { label: string; channel: string; hint: string }> = {
  BIRTHDAY: { label: "Birthday", channel: "Birthdays", hint: "The person's name and a birthday picture. Never their age." },
  ANNIVERSARY: { label: "Work anniversary", channel: "Work anniversaries", hint: "How many years, and a message from each manager under their own name, all in one post." },
  JOINER: { label: "New joiner", channel: "New joiners", hint: "Role and department, once onboarding is done. The phone number only if they agreed." },
};

export const CELEBRATION_STATUS: Record<CelebrationPostStatus, { label: string; tone: "success" | "warning" | "info" | "neutral" }> = {
  WILL_POST: { label: "Will be posted", tone: "info" },
  WAITING: { label: "Waiting for onboarding", tone: "warning" },
  SKIPPED: { label: "Left out", tone: "neutral" },
  OPTED_OUT: { label: "Opted out", tone: "neutral" },
  POSTED: { label: "Posted", tone: "success" },
  OFF: { label: "Not turned on", tone: "neutral" },
};

export const CELEBRATION_COPY = {
  title: "Celebrations",
  description: "Birthdays, work anniversaries and new joiners that WebTrak shares in Google Chat.",
  refresh: "Refresh",
  upcomingTitle: "The next two weeks",
  upcomingHint: "Posted in the morning of the day. A work anniversary goes out as soon as all managers have written, or in the evening with the messages there are.",
  emptyTitle: "Nothing coming up",
  emptyHr: "Birthdays, anniversaries and joiners of the next two weeks appear here.",
  emptyManager: "When someone on your team has a work anniversary in the next two weeks, you can write them a message here.",
  loadFailed: "The celebrations could not be loaded.",
  retry: "Try again",
  channelsTitle: "Where they are posted",
  channelsHint: "Each kind goes to its own Google Chat space.",
  more: (kind: string) => `Try out ${kind}`,
  openPost: (name: string) => `Open ${name}`,
  writeFor: (name: string) => `Write a message for ${name}`,
  columns: { person: "Person", what: "What", day: "Day", message: "Message", status: "Status", action: "Action" },
  years: (years: number) => (years === 1 ? "1 year" : `${years} years`),
  waitingFor: (names: string[]) => `Waiting for ${names.join(", ")}`,
  noManager: "No manager set. HR can write a message.",
  noMessageYet: "No message yet",
  write: "Write a message",
  open: "Open",
  noKey: "WebTrak can't write in Google Chat yet. An administrator has to add the service account key first.",
  noSpaces: "WebTrak isn't in a shared space yet. In Google Chat, open the space, choose Apps & integrations and add WebTrak.",
  space: "Google Chat space",
  spacePlaceholder: "Choose a space",
  outsiders: (name: string) => `${name} (open to people outside the company)`,
  on: "On",
  off: "Off",
  turnOn: "Turn on",
  turnOff: "Turn off",
  testSpace: "Test in the space",
  testMe: "Test in my own chat",
  testTitle: (space: string) => `Post a test in ${space}?`,
  testText: "Everyone in the space sees it. It says that it is a test, and uses your own name as the example.",
  testConfirm: "Post the test",
  connectHint: "Only the spaces WebTrak is in are listed.",
  connect: "Connect your Google account to choose from all your spaces",
  addTitle: (space: string) => `Add WebTrak to ${space}?`,
  addText: "WebTrak isn't in this space yet, and it can only post where it is a member. Everyone in the space can see that it was added. It only gets messages that mention it.",
  addConfirm: "Add WebTrak",
  allowTitle: (space: string) => `WebTrak isn't in ${space} yet`,
  allowText: "Allow WebTrak once to add itself to spaces you choose. Google asks you; afterwards, choose the space here again. You can also add it yourself in Google Chat, under Apps & integrations.",
  allowConfirm: "Allow at Google",
  startsTomorrow: "Turned on. Posts start tomorrow.",
  turnedOff: "Turned off.",
  spaceSaved: "Space saved.",
  testSent: { me: "Sent. Look at your WebTrak chat in Google Chat.", space: "Posted. Look at the space in Google Chat." },
  failed: "That didn't work. Please try again.",
} as const;

export const CELEBRATION_DIALOG_COPY = {
  label: "Your message",
  placeholder: "What do you value about working with them?",
  hint: "Everyone in the celebrations space will read this, under your name.",
  theirs: (name: string) => `${name}'s message`,
  edit: "Correct",
  stopEditing: "Stop correcting",
  save: "Save message",
  saving: "Saving…",
  close: "Close",
  skip: "Leave this one out",
  restore: "Put it back",
  saved: "Message saved.",
  skipped: "It won't be posted.",
  restored: "It will be posted.",
} as const;

export const CELEBRATION_PRIVACY_COPY = {
  title: "What Google Chat shows about you",
  description: "What the rest of the company can see. Changes are saved at once.",
  celebrate: "Celebrate me",
  celebrateHint: "Your birthday (never your age), work anniversaries and welcome post. Turn this off to be left out.",
  phone: "Show my phone number in my welcome post",
  phoneHint: "Everyone in the new joiners space can see it. It is off unless you turn it on.",
  away: "Show when I'm away as my status",
  awayHint: "When your company turns this on, approved leave and work from home become your status, like “On leave until 4 Jan”. It never says why, and never replaces a status you wrote.",
} as const;
