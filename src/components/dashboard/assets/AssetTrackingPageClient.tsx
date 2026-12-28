"use client";

import { useRef } from "react";
import Link from "next/link";
import { Plus, ScanLine, Upload } from "lucide-react";

import { AssetPanel } from "@/components/dashboard/assets/AssetPanel";
import { AssetQrScanDialog } from "@/components/dashboard/assets/AssetQrScanDialog";
import { AssetTable } from "@/components/dashboard/assets/AssetTable";
import { AssetTasks } from "@/components/dashboard/assets/AssetTasks";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { ManagementListCard, ManagementListContent } from "@/components/dashboard/ui/ManagementListCard";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button, buttonVariants } from "@/components/ui/button";
import { ASSET_COPY as COPY } from "@/constants/assets";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useAuth } from "@/context/AuthContext";
import { useAssetActions } from "@/hooks/assets/useAssetActions";
import { useAssetRegister } from "@/hooks/assets/useAssetRegister";
import { useAssetScan } from "@/hooks/assets/useAssetScan";
import { canManageAssets } from "@/utils/roles";

export function AssetTrackingPageClient() {
  const { user } = useAuth();
  const canManage = canManageAssets(user?.roles);
  const register = useAssetRegister(canManage);
  const actions = useAssetActions(register.refresh);
  const scan = useAssetScan({ signedIn: Boolean(user), canManage, onFound: (asset) => actions.open({ kind: "details", asset }) });
  const fileInput = useRef<HTMLInputElement>(null);

  // Someone without access who opened a sticker's link sees that one asset, read-only. Anyone else is on the way home.
  if (!canManage) {
    return (
      <DashboardPageShell>
        {user ? (
          <EmptyState title={COPY.noAccess} description={COPY.noAccessHint} action={<Link className={buttonVariants({ variant: "outline" })} href={DASHBOARD_ROUTES["my-assets"]}>{COPY.myAssets}</Link>} />
        ) : (
          <TableRowsSkeleton rows={6} columns={5} />
        )}
        {actions.task?.kind === "details" ? <AssetPanel asset={actions.task.asset} onClose={actions.close} /> : null}
      </DashboardPageShell>
    );
  }

  return (
    <DashboardPageShell>
      <ManagementListCard
        title={COPY.title}
        description={COPY.description}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInput}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) void actions.importCsv(file);
              }}
            />
            <Button variant="outline" onClick={scan.start}><ScanLine aria-hidden /> {COPY.scan}</Button>
            <Button variant="outline" onClick={() => fileInput.current?.click()} disabled={actions.busy === "import"}><Upload aria-hidden /> {actions.busy === "import" ? COPY.importing : COPY.import}</Button>
            <Button variant="brand" onClick={() => actions.open({ kind: "add" })}><Plus aria-hidden /> {COPY.add}</Button>
          </div>
        }
        aboveCard={<SummaryStrip label={COPY.summary} items={register.summary} loading={register.summaryLoading} />}
        toolbar={
          <ListToolbar
            className="wt-flush border-0 p-0"
            search={<SearchInput id="asset-search" value={register.searchInput} onChange={register.setSearchInput} placeholder={COPY.search} aria-label={COPY.search} />}
            filters={<ToolbarFilterSelect value={register.category} onChange={register.setCategory} options={register.categoryOptions} aria-label={COPY.category} />}
            activeFilters={register.category ? 1 : 0}
            count={register.loaded ? COPY.count(register.assets.length, register.total) : null}
          />
        }
      >
        {register.failed ? (
          <EmptyState className="border-0" title={COPY.loadFailed} description={COPY.loadFailedHint} action={<Button variant="outline" onClick={register.refresh}>{COPY.retry}</Button>} />
        ) : register.loaded && register.assets.length === 0 && register.filtered ? (
          <EmptyState className="border-0" title={COPY.noMatches} description={COPY.noMatchesHint} action={<Button variant="outline" onClick={register.clearFilters}>{COPY.clearFilters}</Button>} />
        ) : (
          <ManagementListContent isLoading={!register.loaded} isEmpty={register.assets.length === 0} emptyTitle={COPY.empty} emptyDescription={COPY.emptyHint} skeletonColumns={5}>
            <AssetTable assets={register.assets} onTask={actions.open} />
          </ManagementListContent>
        )}
      </ManagementListCard>
      <AssetTasks actions={actions} categories={register.categories} />
      {scan.scanning ? <AssetQrScanDialog onClose={scan.finish} onTagScanned={scan.lookUp} /> : null}
    </DashboardPageShell>
  );
}
