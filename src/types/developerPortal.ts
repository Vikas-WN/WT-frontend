/** The developer portal at /developers. */

export type EndpointMethod = "GET" | "POST";
/** What a key needs: nothing, HR access, or HR access plus the staffing write permission. */
export type EndpointAccess = "none" | "read" | "write";
export type EndpointGroup = "Health" | "Projects" | "Allocations" | "People" | "Staffing requests";
export type JsonValue = string | number | boolean | null | readonly JsonValue[] | { readonly [key: string]: JsonValue };

export interface EndpointParam {
  name: string;
  type: string;
  required: boolean;
  notes: string;
}

export interface EndpointStatus {
  status: string;
  meaning: string;
}

export interface EndpointExample {
  path: string;
  query?: Readonly<Record<string, string>>;
  body?: Readonly<Record<string, string | number>>;
}

export interface DeveloperEndpoint {
  id: string;
  title: string;
  group: EndpointGroup;
  method: EndpointMethod;
  path: string;
  description: string;
  access: EndpointAccess;
  pathParams?: readonly EndpointParam[];
  queryParams?: readonly EndpointParam[];
  headerParams?: readonly EndpointParam[];
  bodyParams?: readonly EndpointParam[];
  example: EndpointExample;
  exampleResponse: JsonValue;
  /** Answers particular to this endpoint; the ones every endpoint can give are in `COMMON_STATUSES`. */
  statusCodes?: readonly EndpointStatus[];
  /** The heading of this endpoint in the integration guide (/documentation/api/integrations.html). */
  docsAnchor: string;
}

export type SampleLanguage = "curl" | "python" | "javascript";
export type CodeSamples = Readonly<Record<SampleLanguage, string>>;

export interface PortalLink {
  label: string;
  description: string;
  href: string;
}

export interface PortalLinkGroup {
  title: string;
  links: readonly PortalLink[];
}

export interface PortalPageInfo {
  href: string;
  label: string;
  title: string;
  description: string;
  /** Words people search for that are not in the title or description. */
  keywords: string;
}

/** A heading with paragraphs and points. Text between backticks is shown as code. */
export interface PortalTopic {
  id: string;
  title: string;
  body?: readonly string[];
  points?: readonly string[];
  ordered?: boolean;
}

export interface PortalError {
  status: string;
  name: string;
  meaning: string;
  action: string;
  retry: string;
}

export type SearchEntryKind = "page" | "endpoint" | "error" | "documentation";

export interface SearchEntry {
  id: string;
  kind: SearchEntryKind;
  title: string;
  detail: string;
  href: string;
  /** Everything searchable that is not in the title or detail. */
  text: string;
}

export type ServiceState = "working" | "down" | "unknown";

export interface PortalHealth {
  web: ServiceState;
  api: ServiceState;
}
