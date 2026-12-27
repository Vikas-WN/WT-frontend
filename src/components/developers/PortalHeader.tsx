"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Menu } from "lucide-react";
import { PortalNav } from "@/components/developers/PortalNav";
import { PortalSearch } from "@/components/developers/PortalSearch";
import { Button } from "@/components/ui/button";
import { PORTAL_COPY } from "@/constants/developerPortal/copy";
import { PORTAL_PATHS } from "@/constants/developerPortal/routes";
import { DASHBOARD_DEFAULT_PATH } from "@/constants/routes";

/** The home page has the search in its own content, so the header leaves it out there. */
export function PortalHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-wt-border bg-wt-page-bg">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-3 px-4 sm:px-6">
        <Link href={PORTAL_PATHS.home} className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wt-brand lg:w-52 lg:shrink-0">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-wt-border bg-white">
            <Image src="/webtrak-logo.png" alt="" width={22} height={22} className="h-5 w-auto" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-semibold text-wt-text">{PORTAL_COPY.product}</span>
            <span className="block truncate text-xs text-wt-text-muted">{PORTAL_COPY.name}</span>
          </span>
        </Link>
        <div className="hidden min-w-0 flex-1 md:block">{pathname === PORTAL_PATHS.home ? null : <PortalSearch className="max-w-md" />}</div>
        <Button variant="ghost" size="sm" nativeButton={false} render={<Link href={DASHBOARD_DEFAULT_PATH} aria-label={PORTAL_COPY.back} />} className="ml-auto">
          <ArrowLeft aria-hidden />
          <span className="hidden sm:inline">{PORTAL_COPY.back}</span>
        </Button>
        {/* A new key on every page, so the menu closes after choosing one. */}
        <details key={pathname} className="group lg:hidden">
          <summary className="flex h-9 cursor-pointer list-none items-center gap-2 rounded-lg border border-wt-border bg-wt-surface-1 px-3 text-[13px] font-semibold text-wt-text focus-visible:outline-2 focus-visible:outline-wt-brand [&::-webkit-details-marker]:hidden">
            <Menu className="size-4" aria-hidden />
            {PORTAL_COPY.menu}
          </summary>
          <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] space-y-5 overflow-y-auto border-b border-wt-border bg-wt-surface-1 p-4 shadow-[var(--wt-shadow-lg)]">
            <PortalSearch className="md:hidden" />
            <PortalNav />
          </div>
        </details>
      </div>
    </header>
  );
}
