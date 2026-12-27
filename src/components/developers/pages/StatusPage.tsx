"use client";

import { RefreshCw } from "lucide-react";
import { Paragraphs } from "@/components/developers/Paragraphs";
import { PortalPage } from "@/components/developers/PortalPage";
import { PortalSection } from "@/components/developers/PortalSection";
import { ServiceStatusRow } from "@/components/developers/ServiceStatusRow";
import { Button } from "@/components/ui/button";
import { STATUS_COPY as COPY } from "@/constants/developerPortal/copy";
import { PORTAL_PAGES } from "@/constants/developerPortal/routes";
import { usePortalHealth } from "@/hooks/developers/usePortalHealth";

const SERVICES = ["web", "api"] as const;

export function StatusPage() {
  const { health, checking, checkedAt, check } = usePortalHealth();
  const refresh = (
    <Button type="button" variant="outline" size="sm" onClick={check} disabled={checking}>
      <RefreshCw aria-hidden />
      {checking ? COPY.loading : COPY.refresh}
    </Button>
  );
  return (
    <PortalPage page={PORTAL_PAGES.status} action={refresh}>
      <div className="space-y-3">
        <ul aria-live="polite" className="divide-y divide-wt-border rounded-xl border border-wt-border bg-wt-surface-1">
          {SERVICES.map((service) => <ServiceStatusRow key={service} {...COPY.services[service]} state={health?.[service]} />)}
        </ul>
        {health?.api === "unknown" ? <p className="text-[13px] text-wt-text-muted">{COPY.unknownNote}</p> : null}
        {checkedAt ? <p className="text-[13px] text-wt-text-faint">{COPY.checkedAt(checkedAt)}</p> : null}
      </div>
      <PortalSection title={COPY.ownChecks}><Paragraphs texts={[COPY.ownChecksText]} /></PortalSection>
    </PortalPage>
  );
}
