import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CodeBlock } from "@/components/developers/CodeBlock";
import { CodeSample } from "@/components/developers/CodeSample";
import { EndpointAnswers } from "@/components/developers/EndpointAnswers";
import { EndpointSummary } from "@/components/developers/EndpointSummary";
import { ParamList } from "@/components/developers/ParamList";
import { PortalSection } from "@/components/developers/PortalSection";
import { REFERENCE_COPY as COPY } from "@/constants/developerPortal/copy";
import { PORTAL_PATHS } from "@/constants/developerPortal/routes";
import type { DeveloperEndpoint } from "@/types/developerPortal";
import { buildCodeSamples } from "@/utils/developerPortal/codeSamples";

const PARAM_SECTIONS = ["pathParams", "queryParams", "headerParams", "bodyParams"] as const;

export function EndpointPage({ endpoint }: { endpoint: DeveloperEndpoint }) {
  return (
    <div className="wt-page-enter px-0! space-y-10">
      <div className="space-y-4">
        <Link href={PORTAL_PATHS.reference} className="inline-flex min-h-9 items-center gap-1.5 rounded-md text-[13px] font-medium text-wt-text-muted hover:text-wt-text focus-visible:outline-2 focus-visible:outline-wt-brand">
          <ArrowLeft className="size-4" aria-hidden />
          {COPY.all}
        </Link>
        <EndpointSummary endpoint={endpoint} />
      </div>
      {PARAM_SECTIONS.map((section) => {
        const params = endpoint[section];
        return params?.length ? <PortalSection key={section} title={COPY[section]}><ParamList params={params} /></PortalSection> : null;
      })}
      <PortalSection title={COPY.request}>
        <CodeSample title={`${COPY.request}: ${endpoint.title}`} samples={buildCodeSamples(endpoint)} />
      </PortalSection>
      <PortalSection title={COPY.response}>
        <CodeBlock title={`${COPY.response}: ${endpoint.title}`} code={JSON.stringify(endpoint.exampleResponse, null, 2)} />
      </PortalSection>
      <EndpointAnswers endpoint={endpoint} />
    </div>
  );
}
