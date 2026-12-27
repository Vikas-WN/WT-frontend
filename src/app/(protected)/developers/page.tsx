import type { Metadata } from "next";
import { HomePage } from "@/components/developers/pages/HomePage";
import { PORTAL_COPY } from "@/constants/developerPortal/copy";
import { PORTAL_PAGES } from "@/constants/developerPortal/routes";

export const metadata: Metadata = {
  title: PORTAL_COPY.metaTitle(PORTAL_PAGES.home.label),
  description: PORTAL_PAGES.home.description,
};

export default function DevelopersHomePage() {
  return <HomePage />;
}
