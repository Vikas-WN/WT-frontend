import { Lock } from "lucide-react";
import Link from "next/link";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { buttonVariants } from "@/components/ui/button";
import { DASHBOARD_ROUTES } from "@/constants/routes";

const COPY = {
  own: "This is your own record. Open it from your profile page instead.",
  other: "Employee profiles in the directory are open to HR and admins only.",
} as const;

type AccessRestrictedProps = {
  /** Why this page is closed to the person; plain words, and nothing about whose record it was. */
  message?: string;
  title?: string;
  backHref?: string;
  backLabel?: string;
  /** HR or an admin opened their own record in the directory. */
  isOwnProfile?: boolean;
};

/** Shown instead of a page the person's role can't open. */
export function AccessRestricted({
  message,
  title = "You can't open this page",
  backHref = DASHBOARD_ROUTES.profile,
  backLabel = "Go to my profile",
  isOwnProfile = false,
}: AccessRestrictedProps = {}) {
  return (
    <DashboardPageShell>
      <EmptyState
        icon={<Lock />}
        title={title}
        description={message ?? (isOwnProfile ? COPY.own : COPY.other)}
        action={<Link href={backHref} className={buttonVariants({ variant: "outline" })}>{backLabel}</Link>}
      />
    </DashboardPageShell>
  );
}
