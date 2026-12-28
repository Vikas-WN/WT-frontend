import { ManageKeysLink } from "@/components/developers/ManageKeysLink";
import { PointList } from "@/components/developers/PointList";
import { PortalPage } from "@/components/developers/PortalPage";
import { TopicList } from "@/components/developers/TopicList";
import { SECURITY_COPY, SECURITY_TOPICS } from "@/constants/developerPortal/guides";
import { PORTAL_PAGES } from "@/constants/developerPortal/routes";

export function SecurityPage() {
  return (
    <PortalPage page={PORTAL_PAGES.security}>
      <section id="leak" className="scroll-mt-20 space-y-3 rounded-xl border border-wt-danger-line bg-wt-danger-soft p-4">
        <h2 className="text-lg font-semibold tracking-tight text-wt-text">{SECURITY_COPY.leakTitle}</h2>
        <PointList points={SECURITY_COPY.leak} ordered />
        <ManageKeysLink />
      </section>
      <TopicList topics={SECURITY_TOPICS} />
    </PortalPage>
  );
}
