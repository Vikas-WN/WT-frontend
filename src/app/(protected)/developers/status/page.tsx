import type { Metadata } from "next";
import { StatusPage } from "@/components/developers/pages/StatusPage";
import { PORTAL_COPY } from "@/constants/developerPortal/copy";
import { PORTAL_PAGES } from "@/constants/developerPortal/routes";

export const metadata: Metadata = {
  title: PORTAL_COPY.metaTitle(PORTAL_PAGES.status.label),
  description: PORTAL_PAGES.status.description,
};

export default function DevelopersStatusPage() {
  return <StatusPage />;
}
