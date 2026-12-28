"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { EmployeeLearningCatalog } from "@/components/learning-development/EmployeeLearningCatalog";
import { LearningPageShell } from "@/components/learning-development/LearningPageShell";
import { TrainingFormPanel } from "@/components/learning-development/TrainingFormPanel";
import { TrainingsTable } from "@/components/learning-development/TrainingsTable";
import { Button } from "@/components/ui/button";
import { LEARNING_COPY as COPY, TRAINING_STATUSES, TRAININGS_HREF } from "@/constants/learning";
import { useAuth } from "@/context/AuthContext";
import { useHrTrainingsList } from "@/hooks/learning/useLearningTrainings";
import { useClientPagination } from "@/hooks/useClientPagination";
import { applyListSort, TRAINING_SORT_OPTIONS } from "@/utils/listSort";
import { formatUiStatusLabel } from "@/utils/statusLabel";

function HrTrainingsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: rows = [], isLoading, isError, refetch } = useHrTrainingsList();
  // What the list shows.
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortId, setSortId] = useState(TRAINING_SORT_OPTIONS[0].id);
  // The open form: a training to edit, or a new one (row null).
  const [editing, setEditing] = useState<{ row: Record<string, unknown> | null } | null>(null);

  // "?create=1" opens the form once, then leaves the address, so going back does not open it again.
  useEffect(() => {
    if (!searchParams.get("create")) return;
    setEditing({ row: null });
    router.replace(TRAININGS_HREF, { scroll: false });
  }, [searchParams, router]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = rows.filter(
      (r) =>
        (!q || String(r.name ?? "").toLowerCase().includes(q) || String(r.id ?? "").includes(q)) &&
        (statusFilter === "ALL" || String(r.status ?? "").toUpperCase() === statusFilter)
    );
    return applyListSort(list, sortId, TRAINING_SORT_OPTIONS);
  }, [rows, search, statusFilter, sortId]);
  const pages = useClientPagination(filtered, { resetKeys: [search, statusFilter, sortId] });
  const newTraining = <Button type="button" onClick={() => setEditing({ row: null })}><Plus aria-hidden />{COPY.newTraining}</Button>;

  return (
    <>
      <PageHero title={COPY.trainings} description={COPY.hrDescription} action={newTraining} />
      <section aria-label={COPY.trainings} className="wt-list-workspace">
        <ListToolbar
          search={<SearchInput id="trainings-search" value={search} onChange={setSearch} placeholder="Name or ID" aria-label="Search trainings" />}
          filters={<ToolbarFilterSelect compact value={statusFilter} onChange={setStatusFilter} aria-label="Status" options={[{ value: "ALL", label: "All statuses" }, ...TRAINING_STATUSES.map((s) => ({ value: s, label: formatUiStatusLabel(s) }))]} />}
          activeFilters={statusFilter === "ALL" ? 0 : 1}
          count={isLoading ? null : `${filtered.length} ${filtered.length === 1 ? "training" : "trainings"}`}
          actions={<RefreshIconButton onClick={() => void refetch()} />}
        />
        {isLoading ? (
          <TableRowsSkeleton rows={8} columns={5} />
        ) : isError ? (
          <EmptyState title={COPY.loadFailed} description="Try again in a moment." action={<Button type="button" variant="outline" onClick={() => void refetch()}>{COPY.retry}</Button>} />
        ) : rows.length === 0 ? (
          <EmptyState title={COPY.noTrainings} description={COPY.noTrainingsHint} />
        ) : filtered.length === 0 ? (
          <EmptyState title={COPY.noMatch} description={COPY.noMatchHint} action={<Button type="button" variant="outline" onClick={() => { setSearch(""); setStatusFilter("ALL"); }}>{COPY.clearFilters}</Button>} />
        ) : (
          <>
            <TrainingsTable
              label={COPY.trainings}
              rows={pages.pageItems}
              sort={{ id: sortId, onChange: setSortId }}
              last={{ heading: "Actions", hideHeading: true, render: (row, _id, name) => <Button type="button" variant="ghost" size="sm" aria-label={`Edit ${name}`} onClick={() => setEditing({ row })}>Edit</Button> }}
            />
            <div className="wt-data-pagination wt-flush">
              <ListPagination page={pages.page} totalPages={pages.totalPages} totalItems={pages.totalItems} rangeStart={pages.rangeStart} rangeEnd={pages.rangeEnd} pageSize={pages.pageSize} pageSizeOptions={pages.pageSizeOptions} onPageChange={pages.setPage} onPageSizeChange={pages.setPageSize} />
            </div>
          </>
        )}
      </section>
      {editing ? <TrainingFormPanel row={editing.row} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); void refetch(); }} /> : null}
    </>
  );
}

export function TrainingsPageClient() {
  const { user } = useAuth();
  const roles = user?.roles ?? [];
  const hasHrAccess = roles.includes("ROLE_HR") || roles.includes("ROLE_ADMIN");
  return (
    <LearningPageShell>
      {hasHrAccess ? (
        <HrTrainingsView />
      ) : (
        <>
          <PageHero title={COPY.trainings} description={COPY.employeeDescription} />
          <EmployeeLearningCatalog />
        </>
      )}
    </LearningPageShell>
  );
}
