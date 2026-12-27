import { PortalLinkGrid } from "@/components/developers/PortalLinkGrid";
import { PortalPage } from "@/components/developers/PortalPage";
import { PortalSection } from "@/components/developers/PortalSection";
import { WEBTRAK_DOCUMENTATION } from "@/constants/developerPortal/documentation";
import { PORTAL_PAGES } from "@/constants/developerPortal/routes";

export function WebTrakPage() {
  return (
    <PortalPage page={PORTAL_PAGES.webtrak}>
      {WEBTRAK_DOCUMENTATION.map((group) => (
        <PortalSection key={group.title} title={group.title}><PortalLinkGrid links={group.links} /></PortalSection>
      ))}
    </PortalPage>
  );
}
