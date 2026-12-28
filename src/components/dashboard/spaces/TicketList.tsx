"use client";

import { useState } from "react";

import { TicketRow } from "@/components/dashboard/spaces/TicketRow";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { SPACE_COPY as COPY, SPACE_LIST_SIZE, SPACES_COPY, TICKET_COPY } from "@/constants/spaces";
import type { SpacePage } from "@/hooks/spaces/useSpacePage";
import { useTicketSearch } from "@/hooks/spaces/useTickets";
import type { Space } from "@/types/space";
import { EMPTY_TICKET_FILTER, isFiltered } from "@/utils/spaces";

const HEADS = [TICKET_COPY.title, TICKET_COPY.status, TICKET_COPY.priority, TICKET_COPY.assignee, TICKET_COPY.due];

/** Every ticket of the space, the newest change first. Unlike the board it shows epics too. */
export function TicketList({ space, page }: { space: Space; page: SpacePage }) {
  // The page belongs to one filter: another filter starts at its first page again.
  const asked = JSON.stringify(page.asked);
  const [place, setPlace] = useState({ asked, index: 0 });
  const index = place.asked === asked ? place.index : 0;
  const found = useTicketSearch(space.key, page.asked, index);

  if (found.isPending) return <TableRowsSkeleton rows={6} columns={5} />;
  if (found.isError) return <EmptyState title={COPY.loadFailed} action={<Button variant="outline" onClick={() => void found.refetch()}>{SPACES_COPY.retry}</Button>} />;
  const { items, total } = found.data;
  if (items.length === 0) {
    return isFiltered(page.asked)
      ? <EmptyState title={COPY.noMatches} action={<Button variant="outline" onClick={() => page.setFilter(EMPTY_TICKET_FILTER)}>{COPY.clearFilters}</Button>} />
      : <EmptyState title={COPY.noTickets} description={COPY.noTicketsHint} action={page.canWrite ? <Button variant="brand" onClick={() => page.start()}>{COPY.newTicket}</Button> : null} />;
  }
  return (
    <div className="overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="hidden border-b border-wt-border bg-wt-surface-2 text-left text-xs text-wt-text-muted md:table-header-group">
            <tr>{HEADS.map((head) => <th key={head} scope="col" className="px-4 py-2 font-medium">{head}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-wt-border">
            {items.map((ticket) => <TicketRow key={ticket.number} space={space} ticket={ticket} onOpen={page.openTicket} />)}
          </tbody>
        </table>
      </div>
      <ListPagination
        page={index + 1}
        totalPages={Math.ceil(total / SPACE_LIST_SIZE)}
        totalItems={total}
        rangeStart={index * SPACE_LIST_SIZE + 1}
        rangeEnd={index * SPACE_LIST_SIZE + items.length}
        pageSize={SPACE_LIST_SIZE}
        loading={found.isFetching}
        onPageChange={(next) => setPlace({ asked, index: next - 1 })}
      />
    </div>
  );
}
