"use client";

import { BoardColumnHead } from "@/components/dashboard/spaces/board/BoardColumnHead";
import { BoardLane } from "@/components/dashboard/spaces/board/BoardLane";
import { BoardSkeleton } from "@/components/dashboard/spaces/board/BoardSkeleton";
import { statusSymbol } from "@/components/dashboard/spaces/TicketMarks";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { Button } from "@/components/ui/button";
import { BOARD_COPY, SPACE_COPY as COPY, SPACE_SETTINGS_COPY, SPACES_COPY } from "@/constants/spaces";
import { useBoard } from "@/hooks/spaces/useBoard";
import { useGlide } from "@/hooks/spaces/useGlide";
import type { SpacePage } from "@/hooks/spaces/useSpacePage";
import type { Space, SpaceBoard } from "@/types/space";
import { cardsIn, EMPTY_TICKET_FILTER, isFiltered, totalIn } from "@/utils/spaces";

const NO_CARDS = { id: "all", label: "", cards: [] };

/** Columns of cards. It scrolls in its own box, so the names of the columns stay in view. */
export function SpaceBoardView({ space, board, page }: { space: Space; board: SpaceBoard; page: SpacePage }) {
  const api = useBoard(space, board, page.asked, page.live, page.openTicket);
  const { cards, lanes, said } = api;
  const box = useGlide(cards.data?.cards, api.dropped);

  if (cards.isPending) return <BoardSkeleton />;
  if (cards.isError && !cards.data) return <EmptyState title={COPY.loadFailed} action={<Button variant="outline" onClick={() => void cards.refetch()}>{SPACES_COPY.retry}</Button>} />;

  const nothing = cards.data.cards.length === 0;
  const filtered = isFiltered(page.asked);
  const joined = board.lanes === "NONE";
  const missing = space.statuses.filter((status) => !board.columns.some((column) => column.statuses.includes(status.id)));
  return (
    <section aria-label={BOARD_COPY.label(board.name)}>
      <p aria-live="polite" className="sr-only">{said}</p>
      {nothing && filtered ? <EmptyState variant="inline" className="mb-3" title={COPY.noMatches} action={<Button size="sm" variant="outline" onClick={() => page.setFilter(EMPTY_TICKET_FILTER)}>{COPY.clearFilters}</Button>} /> : null}
      {nothing && !filtered ? <EmptyState variant="inline" className="mb-3" title={COPY.noTickets} description={COPY.noTicketsHint} /> : null}
      <div ref={box} tabIndex={0} className="flex max-h-[calc(100dvh-14rem)] min-h-96 snap-x flex-col overflow-auto rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-wt-brand sm:snap-none">
        <div className="sticky top-0 z-10 flex min-w-max gap-3 bg-wt-bg">
          {board.columns.map((column) => (
            <BoardColumnHead key={column.id} joined={joined} symbol={statusSymbol(space.statuses.find((status) => status.id === column.statuses[0]))} column={column} shown={cardsIn(column, cards.data.cards).length} total={totalIn(column, cards.data.totals)} />
          ))}
        </div>
        {(lanes.some((lane) => lane.cards.length > 0) ? lanes : [NO_CARDS]).map((lane) => <BoardLane key={lane.id} space={space} board={board} lane={lane} api={api} canWrite={page.canWrite} />)}
      </div>
      {missing.length > 0 ? <p className="mt-2 text-xs text-wt-text-muted">{SPACE_SETTINGS_COPY.notShown(missing.map((status) => status.name).join(", "))}</p> : null}
    </section>
  );
}
