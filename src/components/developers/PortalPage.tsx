import type { ReactNode } from "react";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import type { PortalPageInfo } from "@/types/developerPortal";

interface PortalPageProps {
  page: PortalPageInfo;
  eyebrow?: string;
  action?: ReactNode;
  children: ReactNode;
}

export function PortalPage({ page, eyebrow, action, children }: PortalPageProps) {
  return (
    <div className="max-w-4xl space-y-8">
      <PageHero title={page.title} description={page.description} eyebrow={eyebrow} action={action} />
      {children}
    </div>
  );
}
