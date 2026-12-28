"use client";

import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button } from "@/components/ui/button";
import { DIRECTORY_COPY as COPY, DIRECTORY_FILTER_LABELS, directoryCountLabel } from "@/constants/employeeDirectory";
import type { DirectoryFilters, useDirectoryView } from "@/hooks/employee-directory/useDirectoryView";

const FILTERS: ReadonlyArray<keyof DirectoryFilters> = ["department", "userType", "primarySkill", "secondarySkill"];

export function DirectoryToolbar({ view, loading }: { view: ReturnType<typeof useDirectoryView>; loading: boolean }) {
  return (
    <ListToolbar
      search={<SearchInput id="employee-directory-search" value={view.search} onChange={view.setSearch} placeholder={COPY.search} aria-label={COPY.searchLabel} />}
      activeFilters={view.activeFilters}
      filters={FILTERS.map((key) => (
        <ToolbarFilterSelect
          key={key}
          className="w-full min-w-0 sm:w-48"
          contentClassName="max-w-[min(20rem,calc(100vw-1rem))]"
          placeholder={DIRECTORY_FILTER_LABELS[key].all}
          aria-label={DIRECTORY_FILTER_LABELS[key].name}
          value={view.filters[key]}
          onChange={(value) => view.setFilter(key, value)}
          options={view.filterOptions[key]}
        />
      ))}
      count={loading ? null : directoryCountLabel(view.shownCount)}
      actions={view.isNarrowed ? <Button type="button" variant="ghost" size="sm" onClick={view.clear}>{COPY.clearFilters}</Button> : null}
    />
  );
}
