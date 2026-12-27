import type { EndpointAccess, EndpointStatus, SampleLanguage, SearchEntryKind, ServiceState } from "@/types/developerPortal";
import type { BADGE_TONE } from "@/components/dashboard/ui/badgeTones";

type Tone = keyof typeof BADGE_TONE;

export const PORTAL_COPY = {
  product: "WebTrak",
  name: "Developer portal",
  metaTitle: (page: string) => `${page} | WebTrak developers`,
  back: "Back to WebTrak",
  skip: "Skip to the content",
  navigation: "Developer portal",
  menu: "Menu",
  documentation: "Documentation",
  copy: "Copy",
  copied: "Copied",
  copyLabel: (title: string) => `Copy: ${title}`,
  copyFailed: "Copy failed. Select the text and copy it yourself.",
  language: "Language",
  required: "Required",
  optional: "Optional",
} as const;

export const SEARCH_COPY = {
  label: "Search the portal and the endpoints",
  placeholder: "Search pages, endpoints and errors",
  results: "Search results",
  empty: (query: string) => `Nothing found for “${query}”. Try a word from the path, such as “projects”.`,
  count: (total: number) => (total === 1 ? "1 result" : `${total} results`),
} as const;

export const SEARCH_KIND_LABEL: Record<SearchEntryKind, string> = {
  page: "Page",
  endpoint: "Endpoint",
  error: "Error",
  documentation: "Documentation",
};

export const HOME_COPY = {
  quickStart: "Quick start",
  explore: "Explore",
  internal: "More documentation",
  steps: [
    { title: "Get a key", text: "Ask a WebTrak admin for an app key. You collect it once, from a one-time link." },
    { title: "Store it safely", text: "Put it in your secret manager and read it into `WEBTRAK_API_KEY` when your application starts." },
    { title: "Make a request", text: "Send the key as a bearer token from your server, never from a browser." },
  ],
  sampleTitle: "Your first request",
} as const;

export const SAMPLE_LANGUAGES: ReadonlyArray<{ id: SampleLanguage; label: string }> = [
  { id: "curl", label: "curl" },
  { id: "python", label: "Python" },
  { id: "javascript", label: "JavaScript" },
];

export const REFERENCE_COPY = {
  filterLabel: "Filter the endpoints",
  filterPlaceholder: "Filter by name, path or parameter",
  empty: (query: string) => `No endpoint matches “${query}”.`,
  count: (shown: number, total: number) => (shown === total ? `${total} endpoints` : `${shown} of ${total} endpoints`),
  more: "More documentation",
  access: "Access",
  pathParams: "Path parameters",
  queryParams: "Query parameters",
  headerParams: "Headers",
  bodyParams: "Request body (JSON)",
  request: "Request",
  response: "Example answer",
  answers: "Answers",
  guide: "Read more in the integration guide",
  allErrors: "All errors and what to do",
  all: "All endpoints",
} as const;

export const ACCESS_COPY: Record<EndpointAccess, { label: string; detail: string; tone: Tone }> = {
  none: { label: "No key needed", detail: "Anyone can call it.", tone: "neutral" },
  read: { label: "ROLE_HR", detail: "An app key with the role `ROLE_HR`.", tone: "info" },
  write: {
    label: "ROLE_HR + staffing write",
    detail: "An app key with the role `ROLE_HR` and the permission `ROLE_INTEGRATION_STAFFING_WRITE`.",
    tone: "warning",
  },
};

/** Answers every endpoint that needs a key can give. */
export const COMMON_STATUSES: readonly EndpointStatus[] = [
  { status: "401", meaning: "The key is missing, mistyped, revoked or expired." },
  { status: "403", meaning: "The key lacks a role or permission, or the call came from an address that isn't on its list." },
  { status: "422", meaning: "A parameter is missing or invalid." },
  { status: "429", meaning: "The key made too many requests this minute." },
];

export const STATUS_COPY = {
  services: {
    web: { label: "Website", detail: "The WebTrak website, which also passes your requests on to the API." },
    api: { label: "API and database", detail: "The API behind it, including its connection to the database." },
  },
  states: {
    working: { label: "Working", tone: "success" },
    down: { label: "Not answering", tone: "danger" },
    unknown: { label: "Unknown", tone: "neutral" },
  } satisfies Record<ServiceState, { label: string; tone: Tone }>,
  loading: "Checking…",
  checkedAt: (time: string) => `Checked at ${time}. Checked again every minute while this page is open.`,
  unknownNote: "This environment gave no clear answer to the health check. That alone doesn't mean something is broken.",
  refresh: "Check again",
  ownChecks: "Check it from your own application",
  ownChecksText: "`GET /api/v1/integrations/health` needs no key and answers `{\"status\": \"ok\"}` while the API is up. It doesn't check the database.",
} as const;

export const KEY_ACCESS_COPY = {
  admin: "Open Apps & keys",
  others: "Only WebTrak admins can open Apps & keys. Ask one of them for a key.",
} as const;

export const PORTAL_LINK_COPY = { label: "Developer portal", aria: "Open the developer portal" } as const;
