import type { Metadata } from "next";
import { SyncPage } from "@/components/developers/pages/SyncPage";
import { PORTAL_COPY } from "@/constants/developerPortal/copy";
import { PORTAL_PAGES } from "@/constants/developerPortal/routes";

export const metadata: Metadata = {
  title: PORTAL_COPY.metaTitle(PORTAL_PAGES.sync.label),
  description: PORTAL_PAGES.sync.description,
};

export default function DevelopersSyncPage() {
  return <SyncPage />;
}
