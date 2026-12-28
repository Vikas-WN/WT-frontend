"use client";

import { useQuery } from "@tanstack/react-query";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { MyAssetsTable } from "@/components/dashboard/assets/MyAssetsTable";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ManagementListCard, ManagementListContent } from "@/components/dashboard/ui/ManagementListCard";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { Button } from "@/components/ui/button";
import { MY_ASSETS_COPY as COPY } from "@/constants/assets";
import { hrmsService } from "@/services/hrms.service";
import type { AssetItem } from "@/types/asset";
import { apiCollection } from "@/utils/apiCollection";

/** A plain list of the equipment this person holds. */
export function MyAssetsPanel() {
  const query = useQuery({ queryKey: ["assets", "mine"], queryFn: async () => apiCollection<AssetItem>(await hrmsService.getMyAssets()), retry: 1 });
  const assets = (query.data ?? []).filter((asset) => asset && typeof asset === "object");
  return (
    <DashboardPageShell>
      <ManagementListCard
        title={COPY.title}
        description={COPY.description}
        headerAction={<RefreshIconButton onClick={() => void query.refetch()} loading={query.isFetching} label={COPY.refresh} />}
      >
        {query.isError ? (
          <EmptyState className="border-0" title={COPY.loadFailed} description={COPY.loadFailedHint} action={<Button variant="outline" onClick={() => void query.refetch()}>{COPY.retry}</Button>} />
        ) : (
          <ManagementListContent isLoading={query.isPending} isEmpty={assets.length === 0} emptyTitle={COPY.empty} emptyDescription={COPY.emptyHint} skeletonRows={3}>
            <MyAssetsTable assets={assets} />
          </ManagementListContent>
        )}
      </ManagementListCard>
    </DashboardPageShell>
  );
}
