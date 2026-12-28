import type { ReactNode } from "react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";

/** Learning uses the same page frame as every other dashboard page. */
export function LearningPageShell({ children, className }: { children: ReactNode; className?: string }) {
  return <DashboardPageShell className={className}>{children}</DashboardPageShell>;
}
