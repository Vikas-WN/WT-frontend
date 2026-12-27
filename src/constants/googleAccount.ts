export const GOOGLE_ACCOUNT_QUERY_KEYS = {
  status: ["google-account", "status"] as const,
  finish: (state: string) => ["google-account", "finish", state] as const,
};

export const GOOGLE_ACCOUNT_SETTINGS_HREF = "/dashboard/settings#settings-google";

export const GOOGLE_ACCOUNT_COPY = {
  title: "My Google account",
  description: "Let WebTrak use your own files, chats, calendar and to-dos when you ask it something in Google Chat. You choose at Google what to allow.",
  connected: "Connected",
  notConnected: "Not connected",
  drive: "Google Drive",
  chat: "Google Chat",
  spaces: "Names of my Chat spaces",
  addApp: "Add WebTrak to my Chat spaces",
  calendar: "Calendar",
  todos: "To-dos",
  writeChat: "Send chat messages",
  email: "Send email",
  allowed: "Allowed",
  notAllowed: "Not allowed",
  facts: [
    "It never sends or changes anything by itself. You see the exact message, email, event or to-do first, and nothing happens until you press the button.",
    "It reads only what you can open yourself, and only when you ask or in a routine you set up. Nobody else can use your account here, administrators included.",
    "To answer, the parts it finds are sent to OpenAI. OpenAI says it doesn't train on them by default and may keep them for up to 30 days to check for abuse.",
    "Emails and invitations go only to addresses in the company.",
    "Your questions and answers are deleted after a day.",
  ],
  connect: "Connect my Google account",
  connectMore: "Allow more",
  connecting: "Opening Google…",
  disconnect: "Disconnect",
  confirmTitle: "Disconnect your Google account?",
  confirmText: "WebTrak forgets the permission and gives it back to Google. The next time you sign in to WebTrak, Google may ask you to confirm again.",
  disconnected: "Disconnected.",
  failed: "That didn't work. Please try again.",
  finishing: "Connecting your Google account…",
  done: "You're connected",
  doneText: "Go back to WebTrak in Google Chat and ask again.",
  finishFailed: "Your Google account isn't connected",
  cancelled: "Nothing was allowed at Google, so nothing is connected.",
  back: "Back to Settings",
} as const;
