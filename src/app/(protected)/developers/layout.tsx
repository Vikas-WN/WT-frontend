import type { ReactNode } from "react";
import { StaffOnly } from "@/components/dashboard/client/StaffOnly";
import { PortalShell } from "@/components/developers/PortalShell";

export default function DevelopersLayout({ children }: { children: ReactNode }) {
  return <StaffOnly><PortalShell>{children}</PortalShell></StaffOnly>;
}
