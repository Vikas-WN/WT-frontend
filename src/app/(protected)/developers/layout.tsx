import type { ReactNode } from "react";
import { PortalShell } from "@/components/developers/PortalShell";

export default function DevelopersLayout({ children }: { children: ReactNode }) {
  return <PortalShell>{children}</PortalShell>;
}
