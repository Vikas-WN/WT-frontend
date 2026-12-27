import { permanentRedirect } from "next/navigation";
import { DEVELOPERS_PATH } from "@/constants/developerPortal/routes";

/** The old integrations page is now the developer portal, which also understands its "#section" links. */
export default function IntegrationsApiRoutePage() {
  permanentRedirect(DEVELOPERS_PATH);
}
