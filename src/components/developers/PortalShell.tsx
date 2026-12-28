"use client";

import type { ReactNode } from "react";
import { PortalHeader } from "@/components/developers/PortalHeader";
import { PortalNav } from "@/components/developers/PortalNav";
import { PORTAL_COPY } from "@/constants/developerPortal/copy";
import { useScrollToHash } from "@/hooks/developers/useScrollToHash";

const CONTENT_ID = "portal-content";

export function PortalShell({ children }: { children: ReactNode }) {
  useScrollToHash();
  return (
    <div className="min-h-dvh bg-wt-page-bg text-wt-text">
      <a href={`#${CONTENT_ID}`} className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-wt-surface-1 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-wt-brand">
        {PORTAL_COPY.skip}
      </a>
      <PortalHeader />
      <div className="mx-auto flex max-w-[1280px] px-4 sm:px-6">
        <aside className="sticky top-[var(--wt-header-h)] hidden h-[calc(100dvh-var(--wt-header-h))] w-48 shrink-0 overflow-y-auto border-r border-wt-border py-5 pr-4 lg:block">
          <PortalNav />
        </aside>
        <main id={CONTENT_ID} tabIndex={-1} className="min-w-0 flex-1 py-6 outline-none lg:pl-8">{children}</main>
      </div>
    </div>
  );
}
