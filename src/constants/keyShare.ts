/**
 * Sharing an app key by one-time link. Limits mirror the backend's app/domain/api_key_share_rules.py, and the notices
 * mirror the email in app/domain/api_key_share_email.py: change both together, with NOTICE_VERSION there.
 */
import type { KeyShareLinkHours, KeyShareStatus } from "@/types/keyShare";
import type { BADGE_TONE } from "@/components/dashboard/ui/badgeTones";

/** The public page behind the emailed link. */
export const KEY_SHARE_PATH = "/key-share";

export const SHARE_NAME_MAX = 120;
export const SHARE_MESSAGE_MAX = 500;
/** Sending waits for the mail server, which may take longer than an ordinary request. */
export const SHARE_TIMEOUT_MS = 90_000;

export const KEY_SHARE_QUERY_KEYS = {
  /** Under "apps", so rotating or revoking a key refreshes its links too. */
  list: (appId: number) => ["apps", "shares", appId] as const,
  collect: (token: string) => ["key-share", token] as const,
};

export const LINK_HOUR_OPTIONS: ReadonlyArray<{ value: KeyShareLinkHours; label: string }> = [
  { value: 1, label: "1 hour" },
  { value: 24, label: "24 hours" },
  { value: 72, label: "3 days" },
];

export const SHARE_STATUS: Record<KeyShareStatus, { label: string; tone: keyof typeof BADGE_TONE }> = {
  waiting: { label: "Waiting", tone: "warning" },
  opened: { label: "Collected", tone: "success" },
  cancelled: { label: "Cancelled", tone: "neutral" },
  locked: { label: "Locked: wrong codes", tone: "danger" },
  expired: { label: "Expired", tone: "neutral" },
};

export const SHARE_COPY = {
  action: "Share key",
  title: (app: string) => `Share the key for ${app}`,
  description: "We email a link that opens once. The key itself is never in the email.",
  name: "Recipient's name",
  email: "Recipient's email",
  outside: "This address is outside your organisation. Check it carefully.",
  message: "Message (optional)",
  messageHint: "Say what the key is for. Never paste a key here.",
  linkHours: "Link works for",
  replaces: "A new key is created when they open the link. The current key keeps working until then, and stops at that moment.",
  replacesInUse: (date: string) => `This key was last used on ${date}. That application will need the new key.`,
  noIps: "This key works from any IP address. You can limit that on the Access tab.",
  fullAccess: "This key has Full API access. Turn that off on the Access tab before sharing it.",
  acknowledge: "I have checked the address, and this person is allowed to use this key and the employee data it can read.",
  preview: "Preview email",
  previewTitle: "Email preview",
  previewLoading: "Preparing the preview…",
  previewSubject: "Subject:",
  backToForm: "Back to details",
  send: "Send link",
  sending: "Sending…",
  failed: "The key could not be shared. Please try again.",
  sentTitle: "Link sent",
  sentDescription: (name: string, email: string) => `${name} will get it at ${email}.`,
  codeLabel: "Access code",
  codeHint: (name: string) => `Give this code to ${name} by phone or in person, not by email. It is shown only now, and the link does not work without it.`,
  copyCode: "Copy code",
  copied: "Copied",
  copyFailed: "Copy failed. Select the text and copy it yourself.",
  testInbox: "This is not the live site, so the email went to the test inbox instead of the recipient.",
  tellYou: "We tell you when the key is collected.",
  done: "Done",
  historyEmpty: "This key has not been shared yet.",
  historyError: "The list of links could not be loaded.",
  retry: "Try again",
  sentOn: (date: string, by: string) => `Sent ${date} by ${by}`,
  collectedOn: (date: string, ip: string) => `Collected ${date} from ${ip}`,
  worksUntil: (date: string) => `Link works until ${date}`,
  unknownIp: "an unknown address",
  unknownSender: "an admin",
  cancel: "Cancel link",
  cancelled: "Link cancelled",
  cancelFailed: "The link could not be cancelled.",
  revealHint: "Giving this key to someone else? Don't paste it into email or chat. Share it with a one-time link instead.",
} as const;

export const COLLECT_COPY = {
  pageTitle: "Collect your API key | WebTrak",
  eyebrow: "Secure delivery",
  title: (app: string) => `Your API key for ${app}`,
  intro: (name: string, sender: string) => `Hi ${name}, ${sender} is sharing this key with you.`,
  linkUntil: "Collect it before",
  keyUntil: "Key valid until",
  noEnd: "No end date",
  code: "Access code",
  codeHint: (sender: string) => `${sender} gives you this by phone or in person.`,
  codePlaceholder: "XXXX-XXXX",
  accept: "I am the person this was sent to, and I accept the confidentiality and privacy notices above.",
  open: "Show my key",
  opening: "Opening…",
  once: "The key is shown once. Have your secret manager ready.",
  readyTitle: "Your key",
  readyDetail: "Save it now. This page cannot show it again.",
  hidden: "••••••••••••••••••••••••••••••••",
  show: "Show",
  hide: "Hide",
  copy: "Copy key",
  copied: "Copied",
  copyFailed: "Copy failed. Show the key and select it yourself.",
  usage: "Send it with every request as this header:",
  usageHeader: "Authorization: Bearer <your key>",
  limitRate: (n: number) => `Up to ${n} requests a minute.`,
  limitIps: (ips: string) => `Works only from ${ips}.`,
  goneTitle: "This link is no longer valid",
  goneDetail: "It may have been used, cancelled or replaced, or its time ran out. Ask the person who shared it for a new one. If you never opened it, tell them: someone else may have.",
  collectFailed: "We lost the connection while getting your key. Try again. If the link is then no longer valid, the new key was already created: ask the sender to share it again.",
  loadError: "We couldn't check this link. Check your connection and try again.",
  retry: "Try again",
} as const;

export const KEY_NOTICES: ReadonlyArray<{ title: string; points: readonly string[] }> = [
  {
    title: "Confidentiality",
    points: [
      "The key is only for you and the application named above. Do not forward the link or share the key.",
      "Store it in a secret manager or a protected environment variable. Never put it in source code, chat, email, tickets or screenshots.",
      "If it may have leaked, tell the sender at once so they can revoke it.",
    ],
  },
  {
    title: "Privacy",
    points: [
      "The WebTrak API can return personal data about Webknot employees. Use it only for the purpose this key was issued for, keep no more than you need, and do not pass it on.",
      "When you collect the key, we record your email address, the time and your IP address, and tell the sender. Use of the key is also logged.",
    ],
  },
];
