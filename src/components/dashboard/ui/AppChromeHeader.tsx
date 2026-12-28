import type { ReactNode } from "react";
import { DASHBOARD_HEADER_CLASS } from "@/components/dashboard/ui/sidebarLayout";

export function AppChromeHeader({ children }: { children: ReactNode }) {
  return <header className={DASHBOARD_HEADER_CLASS}>{children}</header>;
}
