import { PortalPage } from "@/components/developers/PortalPage";
import { TopicList } from "@/components/developers/TopicList";
import { SYNC_TOPICS } from "@/constants/developerPortal/guides";
import { PORTAL_PAGES } from "@/constants/developerPortal/routes";

export function SyncPage() {
  return <PortalPage page={PORTAL_PAGES.sync}><TopicList topics={SYNC_TOPICS} /></PortalPage>;
}
