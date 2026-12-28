"use client";

import { FilterDisclosure } from "@/components/dashboard/ui/FilterDisclosure";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { DatePicker } from "@/components/ui/date-picker";
import { ALL_FILTER, PEOPLE_ALLOCATIONS_COPY as COPY, PEOPLE_ALLOCATION_STATUS_FILTER_OPTIONS, PEOPLE_ALLOCATION_TYPE_FILTER_OPTIONS } from "@/constants/peopleAllocations";
import type { PeopleAllocationsState } from "@/hooks/allocation/usePeopleAllocations";

type Option = { value: string; label: string };

/** Names the choice for "everything", so a closed filter still says what it filters. */
const withAll = (label: string, options: readonly Option[]): Option[] => [{ value: ALL_FILTER, label }, ...options.filter((option) => option.value !== ALL_FILTER)];

export function PeopleAllocationFilters({ view }: { view: PeopleAllocationsState }) {
  const { filters, setFilter } = view;
  const selects = [
    { key: "project", label: COPY.project, options: withAll(COPY.allProjects, view.projectOptions) },
    { key: "client", label: COPY.client, options: withAll(COPY.allClients, view.clientOptions) },
    { key: "type", label: COPY.type, options: withAll(COPY.allTypes, PEOPLE_ALLOCATION_TYPE_FILTER_OPTIONS) },
    { key: "status", label: COPY.status, options: withAll(COPY.allStatuses, PEOPLE_ALLOCATION_STATUS_FILTER_OPTIONS) },
  ] as const;
  const dates = [
    { key: "endFrom", label: COPY.endFrom },
    { key: "endTo", label: COPY.endTo },
  ] as const;
  return (
    <div className="wt-list-toolbar">
      <FilterDisclosure activeCount={view.activeFilters}>
        <div className="flex flex-wrap items-center gap-2">
      {selects.map(({ key, label, options }) => (
        <ToolbarFilterSelect key={key} id={`people-${key}`} className="w-full min-w-0 sm:w-40" aria-label={label} value={filters[key]} options={options} onChange={(value) => setFilter(key, value || ALL_FILTER)} />
      ))}
      {dates.map(({ key, label }) => (
        <span key={key} className="flex items-center gap-2 text-sm text-wt-text-muted">
          <label htmlFor={`people-${key}`} className="whitespace-nowrap">{label}</label>
          <DatePicker id={`people-${key}`} className="w-36" value={filters[key]} onChange={(value) => setFilter(key, value)} />
        </span>
      ))}
        </div>
      </FilterDisclosure>
    </div>
  );
}
