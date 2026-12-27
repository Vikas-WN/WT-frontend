import type { Metadata } from "next";
import { SecurityPage } from "@/components/developers/pages/SecurityPage";
import { PORTAL_COPY } from "@/constants/developerPortal/copy";
import { PORTAL_PAGES } from "@/constants/developerPortal/routes";

export const metadata: Metadata = {
  title: PORTAL_COPY.metaTitle(PORTAL_PAGES.security.label),
  description: PORTAL_PAGES.security.description,
};

export default function DevelopersSecurityPage() {
  return <SecurityPage />;
}
