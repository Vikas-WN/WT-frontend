import { Hammer } from "lucide-react";
import type { ReactNode } from "react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageHero } from "@/components/dashboard/ui/PageHero";

type ComingSoonPanelProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  /** When false, render without DashboardPageShell (it is already inside one). */
  withShell?: boolean;
};

/** A page that exists but is switched off here. It says so, and pretends nothing else. */
export function ComingSoonPanel({ title, description = "This page is not switched on yet.", icon, withShell = true }: ComingSoonPanelProps) {
  const body = (
    <>
      <PageHero title={title} />
      <EmptyState icon={icon ?? <Hammer />} title="Not available yet" description={description} />
    </>
  );
  return withShell ? <DashboardPageShell>{body}</DashboardPageShell> : body;
}
