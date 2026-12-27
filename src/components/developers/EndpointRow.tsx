import Link from "next/link";
import { MethodBadge } from "@/components/developers/MethodBadge";
import { ACCESS_COPY } from "@/constants/developerPortal/copy";
import { endpointPath } from "@/constants/developerPortal/routes";
import type { DeveloperEndpoint } from "@/types/developerPortal";

export function EndpointRow({ endpoint }: { endpoint: DeveloperEndpoint }) {
  return (
    <Link
      href={endpointPath(endpoint.id)}
      className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 transition-colors hover:bg-wt-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-wt-brand"
    >
      <MethodBadge method={endpoint.method} />
      <span className="text-sm font-semibold text-wt-text">{endpoint.title}</span>
      <span className="text-xs text-wt-text-faint sm:ml-auto">{ACCESS_COPY[endpoint.access].label}</span>
      <code className="w-full font-mono text-[13px] text-wt-text-muted [overflow-wrap:anywhere]">{endpoint.path}</code>
    </Link>
  );
}
