"use client";

import { FilterDisclosure } from "@/components/dashboard/ui/FilterDisclosure";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { SelectField } from "@/components/dashboard/ui/forms";
import { DatePicker } from "@/components/ui/date-picker";
import { ALL_FILTER, PEOPLE_ALLOCATIONS_COPY as COPY, PEOPLE_ALLOCATION_STATUS_FILTER_OPTIONS, PEOPLE_ALLOCATION_TYPE_FILTER_OPTIONS } from "@/constants/peopleAllocations";
import type { PeopleAllocationsState } from "@/hooks/allocation/usePeopleAllocations";

const withAll = (options: Array<{ value: string; label: string }>) => [{ value: ALL_FILTER, label: COPY.all }, ...options];

/** Search first; the six filters sit in one quiet row under it and fold away on a phone. */
export function PeopleAllocationFilters({ view }: { view: PeopleAllocationsState }) {
  const { filters, setFilter } = view;
  const active = [filters.endFrom, filters.endTo].filter(Boolean).length + [filters.status, filters.type, filters.project, filters.client].filter((value) => value !== ALL_FILTER).length;
  return (
    <div className="space-y-3">
      <SearchInput id="people-allocations-search" value={filters.search} onChange={(value) => setFilter("search", value)} placeholder={COPY.searchPlaceholder} aria-label={COPY.searchLabel} />
      <FilterDisclosure activeCount={active}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <SelectField label={COPY.project} value={filters.project} options={withAll(view.projectOptions)} onChange={(value) => setFilter("project", value || ALL_FILTER)} clearSelectionOnEmptyInput={false} />
          <SelectField label={COPY.client} value={filters.client} options={withAll(view.clientOptions)} onChange={(value) => setFilter("client", value || ALL_FILTER)} clearSelectionOnEmptyInput={false} />
          <SelectField label={COPY.type} value={filters.type} options={PEOPLE_ALLOCATION_TYPE_FILTER_OPTIONS} onChange={(value) => setFilter("type", value || ALL_FILTER)} clearSelectionOnEmptyInput={false} />
          <SelectField label={COPY.status} value={filters.status} options={PEOPLE_ALLOCATION_STATUS_FILTER_OPTIONS} onChange={(value) => setFilter("status", value || ALL_FILTER)} clearSelectionOnEmptyInput={false} />
          <DatePicker label={COPY.endFrom} value={filters.endFrom} onChange={(value) => setFilter("endFrom", value)} />
          <DatePicker label={COPY.endTo} value={filters.endTo} onChange={(value) => setFilter("endTo", value)} />
        </div>
      </FilterDisclosure>
    </div>
  );
}
