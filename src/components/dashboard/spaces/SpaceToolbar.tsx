"use client";

import { FilterMenu } from "@/components/dashboard/spaces/FilterMenu";
import { PeopleFilter } from "@/components/dashboard/spaces/PeopleFilter";
import { SavedFilterMenu } from "@/components/dashboard/spaces/SavedFilterMenu";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button } from "@/components/ui/button";
import { FILTER_COPY, SPACE_COPY as COPY } from "@/constants/spaces";
import type { SpacePage } from "@/hooks/spaces/useSpacePage";
import type { Space } from "@/types/space";
import { EMPTY_TICKET_FILTER, isFiltered } from "@/utils/spaces";

/** Which board, which tickets. */
export function SpaceToolbar({ space, page }: { space: Space; page: SpacePage }) {
  const { filter, setFilter } = page;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {page.view === "board" && space.boards.length > 1 && page.board ? (
        <div className="w-full sm:w-48"><ToolbarFilterSelect value={String(page.board.id)} onChange={(id) => { if (id) page.setBoard(Number(id)); }} options={space.boards.map((board) => ({ value: String(board.id), label: board.name }))} aria-label={COPY.board} /></div>
      ) : null}
      <div className="w-full sm:w-56">
        <SearchInput id="ticket-search" value={filter.q} onChange={(q) => setFilter({ ...filter, q })} placeholder={COPY.search} aria-label={COPY.search} />
      </div>
      <PeopleFilter space={space} filter={filter} onChange={setFilter} />
      <Button variant={filter.mine ? "secondary" : "outline"} aria-pressed={filter.mine} onClick={() => setFilter({ ...filter, mine: !filter.mine })}>{FILTER_COPY.mine}</Button>
      <FilterMenu space={space} filter={filter} onChange={setFilter} />
      <SavedFilterMenu space={space} filter={filter} onPick={setFilter} />
      {isFiltered(filter) ? <Button variant="ghost" onClick={() => setFilter(EMPTY_TICKET_FILTER)}>{COPY.clearFilters}</Button> : null}
    </div>
  );
}
