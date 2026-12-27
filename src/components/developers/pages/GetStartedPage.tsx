import { CodeBlock } from "@/components/developers/CodeBlock";
import { CodeSample } from "@/components/developers/CodeSample";
import { EnvironmentList } from "@/components/developers/EnvironmentList";
import { ManageKeysLink } from "@/components/developers/ManageKeysLink";
import { Paragraphs } from "@/components/developers/Paragraphs";
import { PointList } from "@/components/developers/PointList";
import { PortalLinkGrid } from "@/components/developers/PortalLinkGrid";
import { PortalNote } from "@/components/developers/PortalNote";
import { PortalPage } from "@/components/developers/PortalPage";
import { PortalSection } from "@/components/developers/PortalSection";
import { HOME_COPY } from "@/constants/developerPortal/copy";
import { FIRST_REQUEST_SAMPLES } from "@/constants/developerPortal/firstRequest";
import { GET_STARTED_COPY as COPY, SET_VARIABLES_SAMPLE } from "@/constants/developerPortal/guides";
import { PORTAL_PAGES } from "@/constants/developerPortal/routes";

const NEXT_PAGES = [PORTAL_PAGES.reference, PORTAL_PAGES.sync, PORTAL_PAGES.security];

export function GetStartedPage() {
  return (
    <PortalPage page={PORTAL_PAGES.getStarted}>
      <PortalSection id={COPY.key.id} title={COPY.key.title}>
        <PointList points={COPY.key.points} />
        <ManageKeysLink />
      </PortalSection>
      <PortalSection id={COPY.environment.id} title={COPY.environment.title}>
        <Paragraphs texts={COPY.environment.body} />
        <EnvironmentList />
        <PortalNote text={COPY.environment.note} />
      </PortalSection>
      <PortalSection id={COPY.authentication.id} title={COPY.authentication.title}>
        <Paragraphs texts={COPY.authentication.body} />
        <PortalNote text={COPY.authentication.note} />
        <Paragraphs texts={[COPY.variables.text]} />
        <CodeBlock title={COPY.variables.title} code={SET_VARIABLES_SAMPLE} />
      </PortalSection>
      <PortalSection id={COPY.first.id} title={COPY.first.title}>
        <Paragraphs texts={COPY.first.body} />
        <CodeSample title={HOME_COPY.sampleTitle} samples={FIRST_REQUEST_SAMPLES} />
      </PortalSection>
      <PortalSection title={COPY.next}><PortalLinkGrid links={NEXT_PAGES} /></PortalSection>
    </PortalPage>
  );
}
