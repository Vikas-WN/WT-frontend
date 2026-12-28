"use client";

import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { AllocationRowsSkeleton } from "@/components/dashboard/allocation/AllocationRowsSkeleton";
import { AllocationTimeline } from "@/components/dashboard/allocation/AllocationTimeline";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PEOPLE_ALLOCATIONS_COPY } from "@/constants/peopleAllocations";
import { PROJECT_RECORD_COPY as COPY } from "@/constants/projectRecord";
import { useProjectPeople } from "@/hooks/allocation/useProjectRecord";
import type { AllocationProjectEmployee } from "@/utils/allocationProjectEmployees";
import { allocationTimeline } from "@/utils/allocationTimeline";

function PersonLine({ person, busy, onDeallocate }: { person: AllocationProjectEmployee; busy: boolean; onDeallocate: (id: number) => void }) {
  const start = person.startDate ?? "";
  const end = person.endDate ?? "";
  return (
    <li className="grid items-center gap-x-6 gap-y-2 py-2.5 sm:grid-cols-[minmax(0,1.2fr)_3rem_minmax(0,1.2fr)_auto]">
      <div className="flex min-w-0 items-center gap-2.5">
        <PersonFace name={person.employeeName} who={personKey({ email: person.employeeEmail })} />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-wt-text">{person.employeeName}</p>
          <p className="truncate text-xs text-wt-text-muted" title={person.employeeEmail}>{person.role || person.employeeEmail}</p>
        </div>
      </div>
      <p className="text-sm font-medium tabular-nums text-wt-text"><span className="sr-only">{COPY.share}: </span>{person.allocatedPercent === undefined ? "—" : `${person.allocatedPercent}%`}</p>
      <AllocationTimeline start={start} end={end} timeline={allocationTimeline(start, end)} />
      {person.allocationId === undefined ? null : (
        <Button type="button" variant="outline" size="sm" className="justify-self-start" disabled={busy} aria-label={COPY.deallocateName(person.employeeName)} onClick={() => onDeallocate(person.allocationId!)}>
          {COPY.deallocate}
        </Button>
      )}
    </li>
  );
}

/** Who is on the project now, with their share and dates, and a way to end an allocation. */
export function ProjectPeople({ code, projectName }: { code: string; projectName: string }) {
  const { query, people, search, setSearch, term, confirming, setConfirming, busyId, deallocate } = useProjectPeople(code);
  const body = query.isLoading ? (
    <AllocationRowsSkeleton rows={3} label={COPY.loadingPeople} />
  ) : query.isError ? (
    <EmptyState variant="inline" title={COPY.peopleFailed} action={<Button type="button" variant="outline" size="sm" onClick={() => void query.refetch()}>{COPY.retry}</Button>} />
  ) : people.length ? (
    <ul className="divide-y divide-wt-border border-y border-wt-border">
      {people.map((person, index) => (
        <PersonLine key={person.allocationId ?? `${person.employeeEmail}-${index}`} person={person} busy={busyId !== null} onDeallocate={(id) => setConfirming({ id, name: person.employeeName })} />
      ))}
    </ul>
  ) : term ? (
    <EmptyState variant="inline" title={COPY.noPeopleMatch} action={<Button type="button" variant="outline" size="sm" onClick={() => setSearch("")}>{COPY.clearSearch}</Button>} />
  ) : (
    <EmptyState variant="inline" title={COPY.noPeople} description={COPY.noPeopleHint} />
  );

  return (
    <section aria-label={COPY.people}>
      <div className="mb-2 flex min-h-8 items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-wt-text">{COPY.people}</h3>
        <div className="flex items-center gap-2 text-xs tabular-nums text-wt-text-muted">
          {query.data ? COPY.peopleCount(people.length) : null}
          <RefreshIconButton onClick={() => void query.refetch()} loading={query.isFetching} label={COPY.refreshPeople} />
        </div>
      </div>
      <SearchInput id="project-people-search" className="mb-2 sm:max-w-xs" value={search} onChange={setSearch} placeholder={COPY.searchPeople} aria-label={COPY.searchPeople} />
      {body}
      <ConfirmDialog
        open={confirming !== null}
        tone="danger"
        title={confirming ? PEOPLE_ALLOCATIONS_COPY.confirmDeallocateTitle(confirming.name, projectName) : ""}
        description={PEOPLE_ALLOCATIONS_COPY.confirmDeallocateBody}
        confirmLabel={PEOPLE_ALLOCATIONS_COPY.confirmDeallocate}
        onCancel={() => setConfirming(null)}
        onConfirm={() => void deallocate()}
      />
    </section>
  );
}
