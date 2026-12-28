"use client";

import Link from "next/link";
import { useState } from "react";

import { ComplianceTable } from "@/components/dashboard/compliance/ComplianceTable";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { LifecycleNav } from "@/components/dashboard/employee/LifecycleNav";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { Button, buttonVariants } from "@/components/ui/button";
import { COMPLIANCE_CATEGORIES, COMPLIANCE_COPY as COPY, peopleCountLabel } from "@/constants/compliance";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useAuth } from "@/context/AuthContext";
import { useComplianceNudges } from "@/hooks/compliance/useComplianceNudges";
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/hooks/useClientPagination";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import type { ComplianceCategory } from "@/services/hrms.service";

export function CompliancePageClient() {
  const { user, status: authStatus } = useAuth();
  const canView = Boolean(user?.roles?.includes("ROLE_HR") || user?.roles?.includes("ROLE_ADMIN"));

  // What the list shows: the kind of gap, the search, and where in the list we are.
  const [category, setCategory] = useState<ComplianceCategory>("missing_documents");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const term = useSearchTerm(search).trim();

  const { data, isLoading, isError, isFetching, refetch } = useComplianceNudges({
    enabled: authStatus === "authenticated" && canView,
    category,
    page,
    pageSize,
    search: term || undefined,
  });

  if (authStatus !== "loading" && !canView) {
    return (
      <DashboardPageShell>
        <PageHero title={COPY.title} />
        <EmptyState title={COPY.noAccessTitle} description={COPY.noAccess} action={<Link href={DASHBOARD_ROUTES.profile} className={buttonVariants({ variant: "outline" })}>{COPY.back}</Link>} />
      </DashboardPageShell>
    );
  }

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const firstPage = (change: () => void) => {
    change();
    setPage(0);
  };

  const list = () => {
    if (isLoading) return <TableRowsSkeleton rows={8} columns={category === "exit_survey_pending" ? 4 : 3} />;
    if (isError) return <EmptyState title={COPY.failed} description={COPY.failedHint} action={<Button variant="outline" onClick={() => void refetch()}>{COPY.retry}</Button>} />;
    if (items.length) return <ComplianceTable items={items} showLastDay={category === "exit_survey_pending"} />;
    if (term) return <EmptyState title={COPY.noMatch} action={<Button variant="outline" onClick={() => firstPage(() => setSearch(""))}>{COPY.clearSearch}</Button>} />;
    return <EmptyState title={COPY.clear} description={COMPLIANCE_CATEGORIES.find(({ id }) => id === category)?.empty} />;
  };

  return (
    <DashboardPageShell>
      <div className="min-w-0 space-y-4">
        <PageHero title={COPY.title} description={COPY.description} />
        <LifecycleNav current="comply" />
        <SummaryStrip
          label={COPY.stripLabel}
          loading={!data && isLoading}
          items={[{ id: "total", label: COPY.total, value: data?.counts?.total_flagged ?? "—" }, ...COMPLIANCE_CATEGORIES.map(({ id, label }) => ({ id, label, value: data?.counts?.[id] ?? "—", selected: id === category, onSelect: () => firstPage(() => setCategory(id)) }))]}
        />
        <div className="wt-list-workspace">
          <ListToolbar
            search={<SearchInput id="compliance-search" value={search} onChange={(value) => firstPage(() => setSearch(value))} placeholder={COPY.search} aria-label={COPY.searchLabel} />}
            count={data ? peopleCountLabel(total) : undefined}
            actions={<RefreshIconButton onClick={() => void refetch()} loading={isFetching} label={COPY.refresh} />}
          />
          <div aria-busy={isFetching}>{list()}</div>
          {total > 0 && !isError ? (
            <ListPagination
              page={page}
              totalPages={Math.max(data?.total_pages ?? 1, 1)}
              totalItems={total}
              rangeStart={page * pageSize + 1}
              rangeEnd={Math.min((page + 1) * pageSize, total)}
              pageSize={pageSize}
              pageSizeOptions={PAGE_SIZE_OPTIONS}
              onPageChange={setPage}
              onPageSizeChange={(size) => firstPage(() => setPageSize(size))}
              loading={isFetching}
            />
          ) : null}
        </div>
      </div>
    </DashboardPageShell>
  );
}
