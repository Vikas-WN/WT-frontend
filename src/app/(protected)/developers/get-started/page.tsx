import type { Metadata } from "next";
import { GetStartedPage } from "@/components/developers/pages/GetStartedPage";
import { PORTAL_COPY } from "@/constants/developerPortal/copy";
import { PORTAL_PAGES } from "@/constants/developerPortal/routes";

export const metadata: Metadata = {
  title: PORTAL_COPY.metaTitle(PORTAL_PAGES.getStarted.label),
  description: PORTAL_PAGES.getStarted.description,
};

export default function DevelopersGetStartedPage() {
  return <GetStartedPage />;
}
