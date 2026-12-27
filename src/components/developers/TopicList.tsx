import { Paragraphs } from "@/components/developers/Paragraphs";
import { PointList } from "@/components/developers/PointList";
import { PortalSection } from "@/components/developers/PortalSection";
import type { PortalTopic } from "@/types/developerPortal";

export function TopicList({ topics }: { topics: readonly PortalTopic[] }) {
  return topics.map((topic) => (
    <PortalSection key={topic.id} id={topic.id} title={topic.title}>
      {topic.body ? <Paragraphs texts={topic.body} /> : null}
      {topic.points ? <PointList points={topic.points} ordered={topic.ordered} /> : null}
    </PortalSection>
  ));
}
