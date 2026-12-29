export const LOGIN_COPY = {
  headline: "Your work day, in one place.",
  tagline: "Leave, time, projects and reviews, for everyone at WebKnot.",
  copyright: (year: number) => `© ${year} WebKnot Technologies`,
  title: "Welcome to WebTrak",
  description: "Sign in with your WebKnot Google account. There is no separate password.",
  google: "Continue with Google",
  redirecting: "Redirecting to Google…",
  checking: "Checking session…",
  helpBefore: "Only registered",
  domain: "@webknot.in",
  helpAfter: "accounts can sign in. If yours doesn't work, contact HR.",
} as const;

/** Small pictures of the app beside the sign-in. Examples, not anyone's data. */
export const LOGIN_PREVIEW = {
  leave: { title: "Leave request", detail: "2 days, Thursday and Friday", state: "Approved" },
  sprint: { title: "Sprint 4", detail: "18 of 24 finished", percent: 75 },
  time: { title: "Time this week", total: "32 h", days: [{ day: "M", percent: 100 }, { day: "T", percent: 88 }, { day: "W", percent: 100 }, { day: "T", percent: 94 }, { day: "F", percent: 18 }] },
} as const;
