import { InlineText } from "@/components/developers/InlineText";
import { MethodBadge } from "@/components/developers/MethodBadge";
import { ACCESS_COPY, REFERENCE_COPY } from "@/constants/developerPortal/copy";
import type { DeveloperEndpoint } from "@/types/developerPortal";

export function EndpointSummary({ endpoint }: { endpoint: DeveloperEndpoint }) {
  return (
    <header className="space-y-4">
      <h1 className="text-[1.6rem] font-semibold tracking-tight text-wt-text">{endpoint.title}</h1>
      <p className="flex flex-wrap items-center gap-3">
        <MethodBadge method={endpoint.method} />
        <code className="min-w-0 font-mono text-sm text-wt-text [overflow-wrap:anywhere]">{endpoint.path}</code>
      </p>
      <p className="max-w-[76ch] text-sm leading-relaxed text-wt-text-muted">{endpoint.description}</p>
      <p className="text-sm text-wt-text-muted">
        <span className="font-semibold text-wt-text">{REFERENCE_COPY.access}: </span>
        <InlineText text={ACCESS_COPY[endpoint.access].detail} />
      </p>
    </header>
  );
}
