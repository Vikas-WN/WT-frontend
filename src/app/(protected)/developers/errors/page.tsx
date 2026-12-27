import type { Metadata } from "next";
import { ErrorsPage } from "@/components/developers/pages/ErrorsPage";
import { PORTAL_COPY } from "@/constants/developerPortal/copy";
import { PORTAL_PAGES } from "@/constants/developerPortal/routes";

export const metadata: Metadata = {
  title: PORTAL_COPY.metaTitle(PORTAL_PAGES.errors.label),
  description: PORTAL_PAGES.errors.description,
};

export default function DevelopersErrorsPage() {
  return <ErrorsPage />;
}
