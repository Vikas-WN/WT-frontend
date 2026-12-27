"use client";

import { CodeSample } from "@/components/developers/CodeSample";
import { InlineText } from "@/components/developers/InlineText";
import { PortalLinkGrid } from "@/components/developers/PortalLinkGrid";
import { PortalPage } from "@/components/developers/PortalPage";
import { PortalSearch } from "@/components/developers/PortalSearch";
import { PortalSection } from "@/components/developers/PortalSection";
import { HOME_COPY } from "@/constants/developerPortal/copy";
import { API_DOCUMENTATION } from "@/constants/developerPortal/documentation";
import { FIRST_REQUEST_SAMPLES } from "@/constants/developerPortal/firstRequest";
import { PORTAL_PAGES } from "@/constants/developerPortal/routes";
import { useLegacySection } from "@/hooks/developers/useLegacySection";

const { home, ...otherPages } = PORTAL_PAGES;
const PAGE_LINKS = Object.values(otherPages);

export function HomePage() {
  useLegacySection();
  return (
    <PortalPage page={home}>
      <PortalSearch className="max-w-2xl" />
      <PortalSection title={HOME_COPY.quickStart}>
        <ol className="grid gap-3 md:grid-cols-3">
          {HOME_COPY.steps.map((step, index) => (
            <li key={step.title} className="rounded-xl border border-wt-border bg-wt-surface-1 p-4">
              <span className="grid size-7 place-items-center rounded-full bg-wt-brand-soft text-[13px] font-semibold text-wt-brand" aria-hidden>{index + 1}</span>
              <h3 className="mt-3 text-sm font-semibold text-wt-text">{step.title}</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-wt-text-muted"><InlineText text={step.text} /></p>
            </li>
          ))}
        </ol>
        <CodeSample title={HOME_COPY.sampleTitle} samples={FIRST_REQUEST_SAMPLES} />
      </PortalSection>
      <PortalSection title={HOME_COPY.explore}><PortalLinkGrid links={PAGE_LINKS} /></PortalSection>
      <PortalSection title={HOME_COPY.internal}><PortalLinkGrid links={API_DOCUMENTATION} /></PortalSection>
    </PortalPage>
  );
}
