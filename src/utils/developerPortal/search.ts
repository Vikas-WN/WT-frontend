import { API_DOCUMENTATION, WEBTRAK_DOCUMENTATION } from "@/constants/developerPortal/documentation";
import { DEVELOPER_ENDPOINTS } from "@/constants/developerPortal/endpoints";
import { ERRORS_COPY, PORTAL_ERRORS, SECURITY_COPY, SECURITY_TOPICS, SYNC_TOPICS } from "@/constants/developerPortal/guides";
import { PORTAL_PAGES, PORTAL_PATHS, endpointPath } from "@/constants/developerPortal/routes";
import type { DeveloperEndpoint, PortalTopic, SearchEntry } from "@/types/developerPortal";
import { plainText } from "@/utils/developerPortal/inlineText";

const MAX_RESULTS = 8;

const words = (query: string) => query.toLowerCase().split(/\s+/).filter(Boolean);

function endpointText(endpoint: DeveloperEndpoint): string {
  const params = [endpoint.pathParams, endpoint.queryParams, endpoint.headerParams, endpoint.bodyParams];
  return [endpoint.group, endpoint.description, ...params.flatMap((list) => list?.map((param) => param.name) ?? [])].join(" ");
}

function topicEntries(topics: readonly PortalTopic[], page: string, pageLabel: string): SearchEntry[] {
  return topics.map((topic) => ({
    id: `${page}#${topic.id}`,
    kind: "page",
    title: topic.title,
    detail: pageLabel,
    href: `${page}#${topic.id}`,
    text: plainText([...(topic.body ?? []), ...(topic.points ?? [])].join(" ")),
  }));
}

export const SEARCH_INDEX: readonly SearchEntry[] = [
  ...Object.values(PORTAL_PAGES).map((page): SearchEntry => ({ id: page.href, kind: "page", title: page.label, detail: page.description, href: page.href, text: page.keywords })),
  ...DEVELOPER_ENDPOINTS.map((endpoint): SearchEntry => ({
    id: endpoint.id,
    kind: "endpoint",
    title: endpoint.title,
    detail: `${endpoint.method} ${endpoint.path}`,
    href: endpointPath(endpoint.id),
    text: endpointText(endpoint),
  })),
  ...topicEntries(SYNC_TOPICS, PORTAL_PATHS.sync, PORTAL_PAGES.sync.label),
  ...topicEntries(SECURITY_TOPICS, PORTAL_PATHS.security, PORTAL_PAGES.security.label),
  ...topicEntries([{ id: "leak", title: SECURITY_COPY.leakTitle, points: SECURITY_COPY.leak }], PORTAL_PATHS.security, PORTAL_PAGES.security.label),
  ...topicEntries([ERRORS_COPY.limits, { ...ERRORS_COPY.dates, body: [ERRORS_COPY.dates.body] }], PORTAL_PATHS.errors, PORTAL_PAGES.errors.label),
  ...PORTAL_ERRORS.map((error): SearchEntry => ({
    id: `error-${error.status}`,
    kind: "error",
    title: `${error.status} ${error.name}`,
    detail: plainText(error.meaning),
    href: `${PORTAL_PATHS.errors}#${errorAnchor(error.status)}`,
    text: plainText(error.action),
  })),
  ...[...API_DOCUMENTATION, ...WEBTRAK_DOCUMENTATION.flatMap((group) => group.links)].map((link): SearchEntry => ({
    id: link.href,
    kind: "documentation",
    title: link.label,
    detail: link.description,
    href: link.href,
    text: "",
  })),
];

/** The heading of an error on the errors page: "502, 504" becomes "error-502-504". */
export function errorAnchor(status: string): string {
  return `error-${status.replace(/\D+/g, "-")}`;
}

/** How well an entry fits: every word must be found somewhere, and a word in the title counts most. */
function score(entry: SearchEntry, terms: readonly string[]): number {
  const title = entry.title.toLowerCase();
  const detail = entry.detail.toLowerCase();
  const text = entry.text.toLowerCase();
  let total = title === terms.join(" ") ? 20 : 0;
  for (const term of terms) {
    if (title.startsWith(term)) total += 10;
    else if (title.includes(term)) total += 6;
    else if (detail.includes(term)) total += 3;
    else if (text.includes(term)) total += 1;
    else return 0;
  }
  return total;
}

/** The best matches first; entries that fit equally well keep the order of the index. */
export function searchPortal(query: string, limit = MAX_RESULTS): SearchEntry[] {
  const terms = words(query);
  if (!terms.length) return [];
  return SEARCH_INDEX.map((entry) => ({ entry, points: score(entry, terms) }))
    .filter((match) => match.points > 0)
    .sort((a, b) => b.points - a.points)
    .slice(0, limit)
    .map((match) => match.entry);
}

export function filterEndpoints(query: string): DeveloperEndpoint[] {
  const terms = words(query);
  return DEVELOPER_ENDPOINTS.filter((endpoint) => {
    const haystack = `${endpoint.title} ${endpoint.method} ${endpoint.path} ${endpointText(endpoint)}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}
