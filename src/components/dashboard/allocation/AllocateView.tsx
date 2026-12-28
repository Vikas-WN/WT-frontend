"use client";

import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import Link from "next/link";
import { useState } from "react";

import { AllocationRowsSkeleton } from "@/components/dashboard/allocation/AllocationRowsSkeleton";
import { PagedFooter } from "@/components/dashboard/allocation/PagedFooter";
import { RecordTable } from "@/components/dashboard/allocation/RecordTable";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { Button } from "@/components/ui/button";
import { ALLOCATE_COPY as COPY, ALLOCATION_COPY, PERSON_COPY } from "@/constants/allocationView";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useClientPagination } from "@/hooks/useClientPagination";
import type { AllocationItem, AllocationRecord } from "@/types/allocationView";
import type { RecordColumn } from "@/types/recordTable";
import { formatApiDateDisplay } from "@/utils/apiDate";

const COLUMNS: RecordColumn<AllocationItem>[] = [
  { key: "name", label: COPY.person, cell: (item) => <span className="flex min-w-0 items-center gap-2.5"><PersonFace name={item.name} who={personKey({ email: item.email })} /><span className="truncate font-medium">{item.name}</span></span> },
  { key: "role", label: COPY.role, cell: (item) => item.role || "—" },
  { key: "free", label: COPY.free, align: "right", cell: (item) => (item.percent === null ? "—" : `${item.percent}%`) },
  { key: "since", label: COPY.since, cell: (item) => formatApiDateDisplay(item.start) || "—" },
];

/** Who has time for a project today. Allocating starts with one of them. */
export function AllocateView({ available, loading, failed, canOpenPool, onRetry, onAllocate }: { available: readonly AllocationItem[]; loading: boolean; failed: boolean; canOpenPool: boolean; onRetry: () => void; onAllocate: (row: AllocationRecord) => void }) {
  // UI state: the search text.
  const [search, setSearch] = useState("");
  const term = search.trim().toLowerCase();
  const shown = term ? available.filter((item) => [item.name, item.email, item.role].some((value) => value.toLowerCase().includes(term))) : available;
  const pagination = useClientPagination(shown, { pageSize: 25, resetKeys: [term] });
  const body = failed ? (
    <EmptyState title={ALLOCATION_COPY.loadFailed} description={ALLOCATION_COPY.loadFailedHint} action={<Button type="button" variant="outline" onClick={onRetry}>{ALLOCATION_COPY.retry}</Button>} />
  ) : loading && !available.length ? (
    <AllocationRowsSkeleton label={PERSON_COPY.loading} />
  ) : !available.length ? (
    <EmptyState title={COPY.poolEmpty} description={COPY.poolEmptyHint} />
  ) : !shown.length ? (
    <EmptyState title={COPY.noMatch} action={<Button type="button" variant="outline" onClick={() => setSearch("")}>{COPY.clear}</Button>} />
  ) : (
    <>
      <RecordTable
        label={COPY.poolTitle}
        columns={COLUMNS}
        rows={pagination.pageItems}
        rowKey={(item) => item.id}
        actionsLabel={COPY.actions}
        actions={(item) => <Button type="button" variant="outline" size="sm" disabled={!item.email} aria-label={`${ALLOCATION_COPY.allocate} ${item.name}`} onClick={() => onAllocate(item.raw)}>{ALLOCATION_COPY.allocate}</Button>}
      />
      <PagedFooter pagination={pagination} />
    </>
  );

  return (
    <section aria-labelledby="available-now" className="wt-list-workspace">
      <header className="wt-list-heading">
        <div>
          <h2 id="available-now" className="text-base font-semibold text-wt-text">{COPY.poolTitle}</h2>
          <p className="text-sm text-wt-text-muted">{COPY.poolDescription}</p>
        </div>
        {canOpenPool ? <Link href={DASHBOARD_ROUTES["talent-pool"]} className="text-sm font-medium text-wt-brand hover:underline">{COPY.poolAll}</Link> : null}
      </header>
      <ListToolbar search={<SearchInput id="available-search" value={search} onChange={setSearch} placeholder={COPY.search} aria-label={COPY.search} />} count={loading || failed ? undefined : COPY.count(pagination.totalItems)} />
      {body}
    </section>
  );
}
