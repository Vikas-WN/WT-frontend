"use client";

import { useState } from "react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { PagedFooter } from "@/components/dashboard/allocation/PagedFooter";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { ResumesTable } from "@/components/resumes/ResumesTable";
import { Button } from "@/components/ui/button";
import { RESUMES_COPY as COPY } from "@/constants/resumes";
import { useAuth } from "@/context/AuthContext";
import { useEmployeeResumes } from "@/hooks/resumes/useEmployeeResumes";
import { useClientPagination } from "@/hooks/useClientPagination";
import { tableColumnsForResumeRows } from "@/utils/employeeResume";
import { applyListSort, resumeSortOptions, toggleColumnSort } from "@/utils/listSort";
import { canViewEmployeeResumes } from "@/utils/roles";

function ResumesWorkspace() {
  // UI state: the search text and the sort.
  const [search, setSearch] = useState("");
  const [sortId, setSortId] = useState("name_asc");
  const { data, isLoading, isError, isFetching, refetch } = useEmployeeResumes();
  const all = data?.rows ?? [];
  const fields = tableColumnsForResumeRows(all);
  const sortOptions = resumeSortOptions(fields);
  const term = search.trim().toLowerCase();
  const matching = term ? all.filter((row) => JSON.stringify(row).toLowerCase().includes(term)) : all;
  const pagination = useClientPagination(applyListSort(matching, sortId, sortOptions), { pageSize: 25, resetKeys: [term, sortId] });

  const body = isLoading ? (
    <div role="status" aria-label={COPY.loading}><TableRowsSkeleton rows={8} columns={5} /></div>
  ) : isError ? (
    <EmptyState title={COPY.loadFailed} description={COPY.loadFailedHint} action={<Button type="button" variant="outline" onClick={() => void refetch()}>{COPY.retry}</Button>} />
  ) : !all.length ? (
    <EmptyState title={COPY.empty} description={COPY.emptyHint} />
  ) : !matching.length ? (
    <EmptyState title={COPY.noMatch} description={COPY.noMatchHint} action={<Button type="button" variant="outline" onClick={() => setSearch("")}>{COPY.clear}</Button>} />
  ) : (
    <>
      <ResumesTable rows={pagination.pageItems} fields={fields} sortId={sortId} sortOptions={sortOptions} onSort={(field) => setSortId(toggleColumnSort(field, sortId, sortOptions))} />
      <PagedFooter pagination={pagination} />
    </>
  );
  return (
    <section aria-label={COPY.list} className="wt-list-workspace">
      <ListToolbar
        search={<SearchInput id="resumes-search" value={search} onChange={setSearch} placeholder={COPY.search} aria-label={COPY.search} />}
        count={isLoading || isError ? undefined : COPY.count(matching.length)}
        actions={<RefreshIconButton onClick={() => void refetch()} loading={isFetching} label={COPY.refresh} />}
      />
      {body}
    </section>
  );
}

/** Links to employees' resumes, for account managers. */
export function ResumesPageClient() {
  const { user, status } = useAuth();
  const canView = canViewEmployeeResumes(user?.roles ?? []);
  return (
    <DashboardPageShell>
      <div className="min-w-0 space-y-4">
        <PageHero title={COPY.title} description={COPY.description} />
        {status === "loading" ? null : status === "authenticated" && canView ? <ResumesWorkspace /> : <EmptyState title={COPY.deniedTitle} description={COPY.denied} />}
      </div>
    </DashboardPageShell>
  );
}
