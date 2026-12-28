import Link from "next/link";
import { MethodBadge } from "@/components/developers/MethodBadge";
import { ACCESS_COPY } from "@/constants/developerPortal/copy";
import { endpointPath } from "@/constants/developerPortal/routes";
import type { DeveloperEndpoint } from "@/types/developerPortal";

export function EndpointRow({ endpoint }: { endpoint: DeveloperEndpoint }) {
  return (
    <Link
      href={endpointPath(endpoint.id)}
      className="grid grid-cols-[3.25rem_minmax(0,1fr)] items-center gap-x-3 gap-y-0.5 px-4 py-2.5 md:grid-cols-[3.25rem_12rem_minmax(0,1fr)_auto] transition-colors hover:bg-wt-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-wt-brand"
    >
      <span><MethodBadge method={endpoint.method} /></span>
      <span className="text-sm font-semibold text-wt-text">{endpoint.title}</span>
      <code className="col-start-2 font-mono text-xs text-wt-text-muted [overflow-wrap:anywhere] md:col-start-auto">{endpoint.path}</code>
      <span className="col-start-2 text-xs text-wt-text-muted md:col-start-auto">{ACCESS_COPY[endpoint.access].label}</span>
    </Link>
  );
}
