import Link from "next/link";
import { PortalSection } from "@/components/developers/PortalSection";
import { StatusCodeList } from "@/components/developers/StatusCodeList";
import { REFERENCE_COPY as COPY } from "@/constants/developerPortal/copy";
import { DOCS } from "@/constants/developerPortal/documentation";
import { PORTAL_PATHS } from "@/constants/developerPortal/routes";
import type { DeveloperEndpoint } from "@/types/developerPortal";
import { endpointStatuses } from "@/utils/developerPortal/endpoints";

const LINK_CLASS = "font-medium text-wt-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-wt-brand";

export function EndpointAnswers({ endpoint }: { endpoint: DeveloperEndpoint }) {
  return (
    <PortalSection title={COPY.answers}>
      <StatusCodeList statuses={endpointStatuses(endpoint)} />
      <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <Link href={PORTAL_PATHS.errors} className={LINK_CLASS}>{COPY.allErrors}</Link>
        <a href={`${DOCS.integrations}#${endpoint.docsAnchor}`} className={LINK_CLASS}>{COPY.guide}</a>
      </p>
    </PortalSection>
  );
}
