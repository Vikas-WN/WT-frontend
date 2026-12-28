import type { PortalLink, PortalLinkGroup } from "@/types/developerPortal";

/** The generated documentation site. Its files are in public/documentation; a unit test checks that every link below exists. */
export const DOCS_ROOT = "/documentation";
const doc = (page: string) => `${DOCS_ROOT}/${page}`;

export const DOCS = {
  home: doc("index.html"),
  integrations: doc("api/integrations.html"),
  integrationErrors: doc("api/integrations.html#errors"),
  calendarFeed: doc("api/integrations.html#calendar-feed-ical"),
  legacyToken: doc("api/integrations.html#legacy-allocation-token-wtint_"),
  endpoints: doc("api/endpoints.html"),
  conventions: doc("api/conventions.html"),
} as const;

export const API_DOCUMENTATION: readonly PortalLink[] = [
  { label: "Integration guide", description: "The full guide, with a real answer for every error.", href: DOCS.integrations },
  { label: "All WebTrak endpoints", description: "The internal endpoints the website uses. App keys can't call them.", href: DOCS.endpoints },
  { label: "API conventions", description: "Envelopes, dates, paging and errors of the internal API.", href: DOCS.conventions },
];

export const WEBTRAK_DOCUMENTATION: readonly PortalLinkGroup[] = [
  {
    title: "Set up",
    links: [
      { label: "Getting started", description: "Who gives you access, and both apps running on your computer.", href: doc("getting-started/index.html") },
      { label: "Backend set-up", description: "Python, the database, migrations and local sign-in.", href: doc("getting-started/backend-setup.html") },
      { label: "Frontend set-up", description: "Node, pnpm and how the website reaches the API.", href: doc("getting-started/frontend-setup.html") },
      { label: "Configuration", description: "Every environment variable and what it does.", href: doc("getting-started/configuration.html") },
      { label: "Tests and checks", description: "What to run before you open a pull request.", href: doc("getting-started/testing.html") },
    ],
  },
  {
    title: "Understand",
    links: [
      { label: "Architecture", description: "The processes, how a request travels and where rules are enforced.", href: doc("architecture/index.html") },
      { label: "Backend layers", description: "Routers, services, repositories and models.", href: doc("architecture/backend-layers.html") },
      { label: "Frontend", description: "Routes, data loading and shared components.", href: doc("architecture/frontend.html") },
      { label: "Authorization and roles", description: "Who may do what, and where that is checked.", href: doc("architecture/authorization.html") },
      { label: "Data model", description: "The tables and how they relate.", href: doc("architecture/data-model.html") },
      { label: "Modules", description: "One page for each part of the product.", href: doc("modules/index.html") },
    ],
  },
  {
    title: "Change",
    links: [
      { label: "Contributing", description: "From an idea to production, and when a change is done.", href: doc("contributing/index.html") },
      { label: "Pull requests", description: "How to raise one, step by step, with an example of a good description.", href: doc("operations/pull-requests.html") },
      { label: "Checks (CI)", description: "What is checked, when, and what to do when a check is red.", href: doc("operations/ci.html") },
      { label: "Change the backend", description: "One feature, from the table to the test.", href: doc("backend/add-a-feature.html") },
      { label: "Raise an issue", description: "What a good bug report says, and what the labels mean.", href: doc("operations/issues.html") },
      { label: "Assistant skills", description: "How the AI assistant's skills are built.", href: doc("modules/assistant.html#skills") },
      { label: "Skill checks", description: "What is checked when a skill changes.", href: doc("operations/ci.html#skill-checks") },
      { label: "Decisions", description: "Why things are the way they are.", href: doc("architecture/decisions.html") },
      { label: "The documentation site", description: "How to change and rebuild these pages.", href: doc("getting-started/docs-site.html") },
    ],
  },
  {
    title: "Release and run",
    links: [
      { label: "Releases", description: "From develop to UAT to production.", href: doc("operations/releases.html") },
      { label: "Release notes", description: "What changed, and what to do when deploying it.", href: doc("operations/release-notes.html") },
      { label: "Deploying", description: "How each app is deployed.", href: doc("operations/deploying.html") },
      { label: "Troubleshooting", description: "Known problems and their fixes.", href: doc("operations/troubleshooting.html") },
      { label: "Security policy", description: "Report a problem, and what everyone agrees to.", href: doc("security/index.html") },
      { label: "Secure coding", description: "The rules for code, with examples.", href: doc("security/secure-coding.html") },
      { label: "Data protection", description: "What is stored about people, who sees it and for how long.", href: doc("security/data-protection.html") },
      { label: "Security practices", description: "How WebTrak is run safely.", href: doc("operations/security.html") },
    ],
  },
];
