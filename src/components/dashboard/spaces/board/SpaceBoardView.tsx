"use client";

import { statusSymbol } from "../TicketMarks";
import { BoardColumnHead } from "@/components/dashboard/spaces/board/BoardColumnHead";
import { BoardLane } from "@/components/dashboard/spaces/board/BoardLane";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { BOARD_COPY, SPACE_COPY as COPY, SPACE_SETTINGS_COPY, SPACES_COPY } from "@/constants/spaces";
import { useBoard } from "@/hooks/spaces/useBoard";
import type { SpacePage } from "@/hooks/spaces/useSpacePage";
import type { Space, SpaceBoard } from "@/types/space";
import { cardsIn, EMPTY_TICKET_FILTER, isFiltered, totalIn } from "@/utils/spaces";

/** Columns of cards. It scrolls in its own box, so the names of the columns stay in view. */
export function SpaceBoardView({ space, board, page }: { space: Space; board: SpaceBoard; page: SpacePage }) {
  const api = useBoard(space, board, page.asked);
  const { cards, lanes, said } = api;

  if (cards.isPending) return <TableRowsSkeleton rows={6} />;
  if (cards.isError) return <EmptyState title={COPY.loadFailed} action={<Button variant="outline" onClick={() => void cards.refetch()}>{SPACES_COPY.retry}</Button>} />;

  const nothing = cards.data.cards.length === 0;
  const filtered = isFiltered(page.asked);
  const missing = space.statuses.filter((status) => !board.columns.some((column) => column.statuses.includes(status.id)));
  return (
    <section aria-label={BOARD_COPY.label(board.name)}>
      <p aria-live="polite" className="sr-only">{said}</p>
      {nothing && filtered ? <EmptyState variant="inline" className="mb-3" title={COPY.noMatches} action={<Button size="sm" variant="outline" onClick={() => page.setFilter(EMPTY_TICKET_FILTER)}>{COPY.clearFilters}</Button>} /> : null}
      {nothing && !filtered ? <EmptyState variant="inline" className="mb-3" title={COPY.noTickets} description={COPY.noTicketsHint} action={page.canWrite ? <Button size="sm" variant="brand" onClick={() => page.start()}>{COPY.newTicket}</Button> : null} /> : null}
      {missing.length > 0 ? <p className="mb-2 text-xs text-wt-text-muted">{SPACE_SETTINGS_COPY.notShown(missing.map((status) => status.name).join(", "))}</p> : null}
      <div tabIndex={0} className="max-h-[calc(100dvh-14rem)] min-h-80 snap-x overflow-auto rounded-xl border border-wt-border bg-wt-surface-1 outline-none focus-visible:ring-2 focus-visible:ring-wt-brand sm:snap-none">
        <div className="min-w-max">
          <div className="sticky top-0 z-10 flex gap-2 border-b border-wt-border bg-wt-surface-1 p-2">
            {board.columns.map((column) => (
              <BoardColumnHead symbol={statusSymbol(space.statuses.find((status) => status.id === column.statuses[0]))} key={column.id} column={column} shown={cardsIn(column, cards.data.cards).length} total={totalIn(column, cards.data.totals)} onAdd={page.canWrite && column.statuses.length > 0 ? () => page.start({ status: column.statuses[0] }) : undefined} />
            ))}
          </div>
          {(lanes.length > 0 ? lanes : [{ id: "all", label: "", cards: [] }]).map((lane) => (
            <BoardLane key={lane.id} space={space} board={board} lane={lane} api={api} canWrite={page.canWrite} onOpen={page.openTicket} />
          ))}
        </div>
      </div>
    </section>
  );
}
