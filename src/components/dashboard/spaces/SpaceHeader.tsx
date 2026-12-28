"use client";

import { SpaceLogo } from "./SpaceLogo";
import { Plus } from "lucide-react";
import Link from "next/link";

import { PageTabs } from "@/components/dashboard/ui/PageTabs";
import { Button } from "@/components/ui/button";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { SPACE_COPY as COPY, SPACES_COPY, type SpaceView } from "@/constants/spaces";
import type { SpacePage } from "@/hooks/spaces/useSpacePage";
import type { Space } from "@/types/space";

export function SpaceHeader({ space, page }: { space: Space; page: SpacePage }) {
  return (
    <div data-page-hero className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-wt-text-muted">
            <Link href={DASHBOARD_ROUTES.spaces} className="hover:text-wt-text hover:underline">{SPACES_COPY.title}</Link> / {space.project_name}
          </p>
          <div className="my-2 flex items-center gap-3"><SpaceLogo space={space} /><h1 className="truncate text-2xl font-semibold text-wt-text">{space.name}</h1></div>
          {space.description ? <p className="max-w-3xl text-sm text-wt-text-muted">{space.description}</p> : null}
        </div>
        {page.canWrite ? <Button variant="brand" onClick={() => page.start()}><Plus aria-hidden /> {COPY.newTicket}</Button> : <p className="text-sm text-wt-text-muted">{COPY.readOnly}</p>}
      </div>
      <PageTabs aria-label={COPY.views} value={page.view} onValueChange={(view) => page.setView(view as SpaceView)} items={page.views} />
    </div>
  );
}
