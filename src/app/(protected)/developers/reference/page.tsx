import type { Metadata } from "next";
import { ReferencePage } from "@/components/developers/pages/ReferencePage";
import { PORTAL_COPY } from "@/constants/developerPortal/copy";
import { PORTAL_PAGES } from "@/constants/developerPortal/routes";

export const metadata: Metadata = {
  title: PORTAL_COPY.metaTitle(PORTAL_PAGES.reference.label),
  description: PORTAL_PAGES.reference.description,
};

export default function DevelopersReferencePage() {
  return <ReferencePage />;
}
