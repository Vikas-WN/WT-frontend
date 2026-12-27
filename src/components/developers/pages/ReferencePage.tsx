"use client";

import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { EndpointRow } from "@/components/developers/EndpointRow";
import { PortalLinkGrid } from "@/components/developers/PortalLinkGrid";
import { PortalPage } from "@/components/developers/PortalPage";
import { PortalSection } from "@/components/developers/PortalSection";
import { REFERENCE_COPY as COPY } from "@/constants/developerPortal/copy";
import { API_DOCUMENTATION } from "@/constants/developerPortal/documentation";
import { PORTAL_PAGES } from "@/constants/developerPortal/routes";
import { useEndpointFilter } from "@/hooks/developers/useEndpointFilter";

export function ReferencePage() {
  const { query, setQuery, groups, shown, total } = useEndpointFilter();
  return (
    <PortalPage page={PORTAL_PAGES.reference}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput id="endpoint-filter" value={query} onChange={setQuery} placeholder={COPY.filterPlaceholder} aria-label={COPY.filterLabel} className="sm:max-w-md" />
        <p role="status" className="text-[13px] text-wt-text-muted">{COPY.count(shown, total)}</p>
      </div>
      {shown === 0 ? <p className="text-sm text-wt-text-muted">{COPY.empty(query.trim())}</p> : null}
      {groups.map(({ group, endpoints }) => (
        <PortalSection key={group} title={group}>
          <ul className="divide-y divide-wt-border overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1">
            {endpoints.map((endpoint) => <li key={endpoint.id}><EndpointRow endpoint={endpoint} /></li>)}
          </ul>
        </PortalSection>
      ))}
      <PortalSection title={COPY.more}><PortalLinkGrid links={API_DOCUMENTATION} /></PortalSection>
    </PortalPage>
  );
}
