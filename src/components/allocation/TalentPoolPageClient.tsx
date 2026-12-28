"use client";

import { useState } from "react";

import { TalentPoolRepairAction } from "@/components/allocation/TalentPoolRepairAction";
import { TalentPoolTable } from "@/components/allocation/TalentPoolTable";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { Button } from "@/components/ui/button";
import { TALENT_POOL_COPY as COPY, TALENT_POOL_LISTS as LISTS } from "@/constants/talentPool";
import { useAuth } from "@/context/AuthContext";
import { useTalentPoolTables } from "@/hooks/allocation/useTalentPool";
import type { TalentPoolTableKey } from "@/utils/talentPool";

function TalentPoolWorkspace({ pool }: { pool: ReturnType<typeof useTalentPoolTables> }) {
  // UI state: which of the two lists is open.
  const [list, setList] = useState<TalentPoolTableKey>("onBench");
  const { data, pages, pageSizes, search, setSearch, loading, error, loadDashboard } = pool;
  const table = list === "onBench" ? data?.on_bench : data?.unallocated;
  const text = LISTS[list];
  const page = pages[list];
  const size = pageSizes[list];
  const total = table?.total_elements ?? 0;

  const body = error ? (
    <EmptyState title={COPY.loadFailed} description={COPY.loadFailedHint} action={<Button type="button" variant="outline" onClick={() => void loadDashboard()}>{COPY.retry}</Button>} />
  ) : !table ? (
    <div role="status" aria-label={COPY.loading}><TableRowsSkeleton rows={6} columns={4} /></div>
  ) : table.items.length ? (
    <>
      <TalentPoolTable label={text.label(total)} rows={table.items} daysLabel={text.days} />
      <div className="wt-data-pagination">
        <ListPagination
          page={page}
          totalPages={Math.max(1, table.total_pages)}
          totalItems={total}
          rangeStart={page * size + 1}
          rangeEnd={Math.min(total, (page + 1) * size)}
          pageSize={size}
          pageSizeOptions={pool.pageSizeOptions}
          loading={loading}
          onPageChange={(next) => void (list === "onBench" ? pool.loadOnBenchPage(next) : pool.loadUnallocatedPage(next))}
          onPageSizeChange={list === "onBench" ? pool.setOnBenchPageSize : pool.setUnallocatedPageSize}
        />
      </div>
    </>
  ) : search.trim() ? (
    <EmptyState title={COPY.noMatch} description={COPY.noMatchHint} action={<Button type="button" variant="outline" onClick={() => setSearch("")}>{COPY.clear}</Button>} />
  ) : (
    <EmptyState title={text.empty} />
  );

  return (
    <section aria-label={COPY.title} aria-busy={loading} className="wt-list-workspace">
      <ListToolbar
        search={<SearchInput id="talent-pool-search" value={search} onChange={setSearch} placeholder={COPY.search} aria-label={COPY.search} />}
        actions={
          <SegmentedTabs
            label={COPY.lists}
            value={list}
            onChange={(value) => setList(value as TalentPoolTableKey)}
            options={[
              { value: "onBench", label: LISTS.onBench.label(data?.on_bench.total_elements ?? 0) },
              { value: "unallocated", label: LISTS.unallocated.label(data?.unallocated.total_elements ?? 0) },
            ]}
          />
        }
      />
      {body}
    </section>
  );
}

/** HR: who has no client project, for how long, and a way to allocate them. */
export function TalentPoolPageClient() {
  const { user, status } = useAuth();
  const canView = status === "authenticated" && (user?.roles ?? []).includes("ROLE_HR");
  const pool = useTalentPoolTables(canView);
  return (
    <DashboardPageShell>
      <div className="min-w-0 space-y-4">
        <PageHero title={COPY.title} description={COPY.description} action={canView ? <TalentPoolRepairAction onFixed={() => void pool.loadDashboard()} /> : undefined} />
        {status === "loading" ? null : canView ? <TalentPoolWorkspace pool={pool} /> : <EmptyState title={COPY.deniedTitle} description={COPY.denied} />}
      </div>
    </DashboardPageShell>
  );
}
