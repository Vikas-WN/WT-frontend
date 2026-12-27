import type { PortalPageInfo } from "@/types/developerPortal";

export const DEVELOPERS_PATH = "/developers";

export const PORTAL_PATHS = {
  home: DEVELOPERS_PATH,
  getStarted: `${DEVELOPERS_PATH}/get-started`,
  reference: `${DEVELOPERS_PATH}/reference`,
  sync: `${DEVELOPERS_PATH}/sync`,
  errors: `${DEVELOPERS_PATH}/errors`,
  security: `${DEVELOPERS_PATH}/security`,
  webtrak: `${DEVELOPERS_PATH}/webtrak`,
  status: `${DEVELOPERS_PATH}/status`,
} as const;

export const endpointPath = (id: string) => `${PORTAL_PATHS.reference}/${id}`;

/** Every page of the portal, in the order of the navigation. */
export const PORTAL_PAGES = {
  home: {
    href: PORTAL_PATHS.home,
    label: "Home",
    title: "Build with WebTrak",
    description: "Read projects, people, allocations and approved hours from your own application, or work on WebTrak itself.",
    keywords: "overview start quick start integrations api",
  },
  getStarted: {
    href: PORTAL_PATHS.getStarted,
    label: "Get started",
    title: "Get started",
    description: "Get a key, choose the environment and make your first request.",
    keywords: "api key token bearer authorization base url environment production uat local curl python javascript first request admin apps",
  },
  reference: {
    href: PORTAL_PATHS.reference,
    label: "API reference",
    title: "API reference",
    description: "Every endpoint an app key may call, with its parameters, an example and its answers.",
    keywords: "endpoints openapi swagger internal list methods paths",
  },
  sync: {
    href: PORTAL_PATHS.sync,
    label: "Paging and sync",
    title: "Paging and sync",
    description: "Read long lists, keep a copy up to date and retry safely.",
    keywords: "page size total updatedSince updated_at incremental poll polling idempotency key retry request id envelope data message",
  },
  errors: {
    href: PORTAL_PATHS.errors,
    label: "Errors and limits",
    title: "Errors and limits",
    description: "What each answer means, how many requests a key may make, and how dates are written.",
    keywords: "status code 4xx 5xx rate limit retry-after back-off date format dd/mm/yyyy timezone ist utc",
  },
  security: {
    href: PORTAL_PATHS.security,
    label: "Security",
    title: "Keep your key safe",
    description: "How to store, share, rotate and revoke a key, and what to do when one leaks.",
    keywords: "secret leak leaked compromised rotate revoke share one-time link ip address allow list personal data privacy roles",
  },
  webtrak: {
    href: PORTAL_PATHS.webtrak,
    label: "Work on WebTrak",
    title: "Work on WebTrak",
    description: "For WebTrak's own developers: set-up, architecture, pull requests, assistant skills and releases.",
    keywords: "contribute internal developer setup install backend frontend tests architecture deploy",
  },
  status: {
    href: PORTAL_PATHS.status,
    label: "Status",
    title: "Status",
    description: "Whether the website and the API answer right now.",
    keywords: "health uptime down outage available",
  },
} as const satisfies Record<string, PortalPageInfo>;

export const PORTAL_NAVIGATION: ReadonlyArray<{ title: string; pages: readonly PortalPageInfo[] }> = [
  { title: "Start", pages: [PORTAL_PAGES.home, PORTAL_PAGES.getStarted] },
  { title: "Integrate", pages: [PORTAL_PAGES.reference, PORTAL_PAGES.sync, PORTAL_PAGES.errors, PORTAL_PAGES.security, PORTAL_PAGES.status] },
  { title: "Contribute", pages: [PORTAL_PAGES.webtrak] },
];

/** The sections of the old /integrations-api page that are not an endpoint, and where each one lives now. */
export const LEGACY_SECTIONS: Readonly<Record<string, string>> = {
  overview: PORTAL_PATHS.home,
  "getting-started": PORTAL_PATHS.getStarted,
  authentication: `${PORTAL_PATHS.getStarted}#authentication`,
  conventions: PORTAL_PATHS.sync,
  errors: PORTAL_PATHS.errors,
  "rate-limits": `${PORTAL_PATHS.errors}#rate-limits`,
  support: `${PORTAL_PATHS.errors}#support`,
};
