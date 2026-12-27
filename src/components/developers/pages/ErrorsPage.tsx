import { ErrorList } from "@/components/developers/ErrorList";
import { Paragraphs } from "@/components/developers/Paragraphs";
import { ParamList } from "@/components/developers/ParamList";
import { PointList } from "@/components/developers/PointList";
import { PortalNote } from "@/components/developers/PortalNote";
import { PortalPage } from "@/components/developers/PortalPage";
import { PortalSection } from "@/components/developers/PortalSection";
import { DOCS } from "@/constants/developerPortal/documentation";
import { DATE_FORMATS, ERRORS_COPY as COPY } from "@/constants/developerPortal/guides";
import { PORTAL_PAGES } from "@/constants/developerPortal/routes";

export function ErrorsPage() {
  return (
    <PortalPage page={PORTAL_PAGES.errors}>
      <PortalSection title={COPY.errors.title}>
        <Paragraphs texts={[COPY.errors.body]} />
        <ErrorList />
        <a href={DOCS.integrationErrors} className="inline-block text-sm font-medium text-wt-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-wt-brand">{COPY.errors.examples}</a>
      </PortalSection>
      <PortalSection id={COPY.limits.id} title={COPY.limits.title}><PointList points={COPY.limits.points} /></PortalSection>
      <PortalSection id={COPY.dates.id} title={COPY.dates.title}>
        <Paragraphs texts={[COPY.dates.body]} />
        <ParamList params={DATE_FORMATS} showRequired={false} />
        <PortalNote text={COPY.dates.note} />
      </PortalSection>
      <PortalSection id={COPY.support.id} title={COPY.support.title}><Paragraphs texts={[COPY.support.body]} /></PortalSection>
    </PortalPage>
  );
}
