"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PORTAL_COPY } from "@/constants/developerPortal/copy";
import { PORTAL_NAVIGATION, PORTAL_PATHS } from "@/constants/developerPortal/routes";
import { cn } from "@/lib/utils";

/** The reference stays marked on the page of one endpoint. */
function isCurrent(pathname: string, href: string): boolean {
  return pathname === href || (href === PORTAL_PATHS.reference && pathname.startsWith(`${href}/`));
}

export function PortalNav() {
  const pathname = usePathname();
  return (
    <nav aria-label={PORTAL_COPY.navigation} className="space-y-4">
      {PORTAL_NAVIGATION.map((group) => (
        <div key={group.title}>
          <p className="mb-1 px-2.5 text-xs font-medium text-wt-text-muted">{group.title}</p>
          <ul className="space-y-0.5">
            {group.pages.map((page) => {
              const current = isCurrent(pathname, page.href);
              return (
                <li key={page.href}>
                  <Link
                    href={page.href}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "flex min-h-8 items-center rounded-lg px-2.5 text-sm pointer-coarse:min-h-11 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wt-brand",
                      current ? "bg-wt-brand-soft font-medium text-wt-brand" : "text-wt-text-muted hover:bg-wt-surface-3 hover:text-wt-text"
                    )}
                  >
                    {page.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
