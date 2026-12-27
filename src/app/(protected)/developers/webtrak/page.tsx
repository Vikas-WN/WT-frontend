import type { Metadata } from "next";
import { WebTrakPage } from "@/components/developers/pages/WebTrakPage";
import { PORTAL_COPY } from "@/constants/developerPortal/copy";
import { PORTAL_PAGES } from "@/constants/developerPortal/routes";

export const metadata: Metadata = {
  title: PORTAL_COPY.metaTitle(PORTAL_PAGES.webtrak.label),
  description: PORTAL_PAGES.webtrak.description,
};

export default function DevelopersWebTrakPage() {
  return <WebTrakPage />;
}
