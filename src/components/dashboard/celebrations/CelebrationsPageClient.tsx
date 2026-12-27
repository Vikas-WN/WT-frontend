"use client";

import { useState } from "react";

import { CelebrationChannels } from "@/components/dashboard/celebrations/CelebrationChannels";
import { CelebrationPostDialog } from "@/components/dashboard/celebrations/CelebrationPostDialog";
import { CelebrationPostTable } from "@/components/dashboard/celebrations/CelebrationPostTable";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ManagementListCard, ManagementListContent } from "@/components/dashboard/ui/ManagementListCard";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { Button } from "@/components/ui/button";
import { CELEBRATION_COPY as COPY, CELEBRATION_HR_ROLES } from "@/constants/celebrationPosts";
import { useAuth } from "@/context/AuthContext";
import { useUpcomingCelebrations } from "@/hooks/celebrations/useCelebrationPosts";
import type { CelebrationPost } from "@/types/celebrationPosts";
import { normalizeRoles } from "@/utils/roles";

export function CelebrationsPageClient() {
  const { user } = useAuth();
  const isHr = normalizeRoles(user?.roles ?? []).some((role) => CELEBRATION_HR_ROLES.includes(role));
  const upcoming = useUpcomingCelebrations();
  // UI state: the post whose dialog is open.
  const [open, setOpen] = useState<CelebrationPost | null>(null);
  const posts = upcoming.data ?? [];
  return (
    <DashboardPageShell>
      <div className="space-y-6">
        <PageHero title={COPY.title} description={COPY.description} raw action={<RefreshIconButton onClick={() => void upcoming.refetch()} loading={upcoming.isFetching} label={COPY.refresh} />} />
        {isHr ? <CelebrationChannels /> : null}
        <ManagementListCard embedded title={COPY.upcomingTitle} description={COPY.upcomingHint}>
          {upcoming.isError ? (
            <EmptyState title={COPY.loadFailed} action={<Button variant="outline" onClick={() => void upcoming.refetch()}>{COPY.retry}</Button>} />
          ) : (
            <ManagementListContent isLoading={upcoming.isLoading} isEmpty={posts.length === 0} emptyTitle={COPY.emptyTitle} emptyDescription={isHr ? COPY.emptyHr : COPY.emptyManager} skeletonColumns={5}>
              <CelebrationPostTable posts={posts} onOpen={setOpen} />
            </ManagementListContent>
          )}
        </ManagementListCard>
      </div>
      {open ? <CelebrationPostDialog post={open} onClose={() => setOpen(null)} /> : null}
    </DashboardPageShell>
  );
}
