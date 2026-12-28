import type { ReactNode } from "react";
import { PAGE_STACK_CLASS } from "@/components/dashboard/ui/uiLayout";
import { cn } from "@/lib/utils";

export function DashboardPageShell({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={cn(
        "relative mx-auto min-h-0 w-full min-w-0 max-w-[1600px] flex-1 px-[var(--wt-page-pad)] pb-10 pt-4 outline-none",
        PAGE_STACK_CLASS,
        className
      )}
    >
      {children}
    </main>
  );
}
