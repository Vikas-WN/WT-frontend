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
    <div className="wt-page-enter px-0! space-y-10">
      <PageHero title={page.title} description={page.description} eyebrow={eyebrow} action={action} />
      {children}
    </div>
  );
}
