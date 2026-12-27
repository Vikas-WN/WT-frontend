import { COMMON_STATUSES } from "@/constants/developerPortal/copy";
import { DEVELOPER_ENDPOINTS } from "@/constants/developerPortal/endpoints";
import { LEGACY_SECTIONS, endpointPath } from "@/constants/developerPortal/routes";
import type { DeveloperEndpoint, EndpointGroup, EndpointStatus } from "@/types/developerPortal";

export const findEndpoint = (id: string) => DEVELOPER_ENDPOINTS.find((endpoint) => endpoint.id === id);

/** Endpoints under their group, in the order they are listed. */
export function groupEndpoints(endpoints: readonly DeveloperEndpoint[]): Array<{ group: EndpointGroup; endpoints: DeveloperEndpoint[] }> {
  const groups = new Map<EndpointGroup, DeveloperEndpoint[]>();
  for (const endpoint of endpoints) groups.set(endpoint.group, [...(groups.get(endpoint.group) ?? []), endpoint]);
  return [...groups].map(([group, list]) => ({ group, endpoints: list }));
}

/** The endpoint's own answers with the common ones, in order. Its own wording wins, because it is more precise. */
export function endpointStatuses({ access, statusCodes = [] }: DeveloperEndpoint): EndpointStatus[] {
  const own = new Set(statusCodes.map((one) => one.status));
  const common = access === "none" ? [] : COMMON_STATUSES.filter((one) => !own.has(one.status));
  const success = [...own].some((status) => status.startsWith("2")) ? [] : [{ status: "200", meaning: "The result, as in the example." }];
  return [...success, ...statusCodes, ...common].sort((a, b) => a.status.localeCompare(b.status));
}

/** Where a section of the old /integrations-api page lives now, from its "#section". */
export function legacySectionPath(hash: string): string | null {
  const id = hash.replace(/^#/, "");
  if (Object.hasOwn(LEGACY_SECTIONS, id)) return LEGACY_SECTIONS[id] ?? null;
  return findEndpoint(id) ? endpointPath(id) : null;
}
