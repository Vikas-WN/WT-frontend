"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

import { SpaceLogo } from "@/components/dashboard/spaces/SpaceLogo";
import { SpaceLogoEditor } from "@/components/dashboard/spaces/SpaceLogoEditor";
import { SpaceViewers } from "@/components/dashboard/spaces/SpaceViewers";
import { PageTabs } from "@/components/dashboard/ui/PageTabs";
import { Button } from "@/components/ui/button";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { SPACE_COPY as COPY, SPACES_COPY, type SpaceView } from "@/constants/spaces";
import type { SpacePage } from "@/hooks/spaces/useSpacePage";
import type { Space } from "@/types/space";

export function SpaceHeader({ space, page }: { space: Space; page: SpacePage }) {
  return (
    <div data-page-hero className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 items-center gap-4">
          {page.isAdmin ? <SpaceLogoEditor space={space} /> : <SpaceLogo space={space} size="lg" />}
          <div className="min-w-0">
            <p className="truncate text-xs text-wt-text-muted">
              {space.as_client ? null : <><Link href={DASHBOARD_ROUTES.spaces} className="hover:text-wt-text hover:underline">{SPACES_COPY.title}</Link> / </>}{space.project_name}
            </p>
            <h1 className="truncate text-2xl font-semibold leading-tight text-wt-text">{space.name}</h1>
            {space.description ? <p title={space.description} className="line-clamp-1 max-w-2xl text-sm text-wt-text-muted">{space.description}</p> : null}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <SpaceViewers live={page.live} viewers={page.viewers} />
          {page.canWrite ? <Button variant="brand" onClick={() => page.start()}><Plus aria-hidden /> {COPY.newTicket}</Button> : <p className="text-sm text-wt-text-muted">{COPY.readOnly}</p>}
        </div>
      </div>
      <PageTabs aria-label={COPY.views} value={page.view} onValueChange={(view) => page.setView(view as SpaceView)} items={page.views} />
    </div>
  );
}
