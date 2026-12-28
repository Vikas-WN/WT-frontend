import { Fragment } from "react";

import { BoardCard } from "@/components/dashboard/spaces/board/BoardCard";
import { BOARD_COLUMN_CLASS } from "@/components/dashboard/spaces/board/boardLayout";
import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { BOARD_COPY as COPY } from "@/constants/spaces";
import type { BoardApi } from "@/hooks/spaces/useBoard";
import { cn } from "@/lib/utils";
import type { Space, SpaceBoard } from "@/types/space";
import { personKey } from "@/utils/person";
import { cardsIn, statusInColumn, type Lane } from "@/utils/spaces";

const DropLine = () => <li aria-hidden className="h-0.5 rounded-full bg-wt-brand" />;

/** One row of the board: a person, a priority, an epic, or everything. */
export function BoardLane({ space, board, lane, api, canWrite, onOpen }: { space: Space; board: SpaceBoard; lane: Lane; api: BoardApi; canWrite: boolean; onOpen: (number: number) => void }) {
  const { drag, place } = api;
  const mine = drag.moving !== null && lane.cards.some((card) => card.number === drag.moving?.number);
  return (
    <div className="border-b border-wt-border last:border-b-0">
      {lane.label ? (
        <h4 className="sticky left-0 flex w-fit items-center gap-2 px-3 pt-2 text-sm font-medium text-wt-text">
          {lane.person ? <PersonFace name={lane.person.name} who={personKey({ email: lane.person.email, userId: lane.person.user_id })} size="xs" /> : null}
          {lane.label} <span className="font-normal text-wt-text-muted">({lane.cards.length})</span>
        </h4>
      ) : null}
      <div className="flex gap-2 p-2">
        {board.columns.map((column) => {
          const cards = cardsIn(column, lane.cards);
          // A card stays in its lane: the lane is what the card is, not a place to drop it.
          const allowed = mine && drag.moving !== null && statusInColumn(space, column, drag.moving.status_id) !== null;
          const spot = drag.spot?.lane === lane.id && drag.spot.column === column.id ? drag.spot.index : null;
          return (
            <ul
              key={column.id}
              aria-label={COPY.lane(lane.label ? `${column.name}, ${lane.label}` : column.name, cards.length)}
              {...drag.list(lane.id, column.id, allowed)}
              className={cn(BOARD_COLUMN_CLASS, "space-y-2 rounded-lg bg-wt-surface-2 p-2 transition-colors", lane.label ? "min-h-16" : "min-h-72", drag.moving && !allowed && "opacity-50", spot !== null && "bg-wt-brand-soft")}
            >
              {cards.map((card, index) => (
                <Fragment key={card.number}>
                  {spot === index ? <DropLine /> : null}
                  <BoardCard space={space} board={board} card={card} index={index} count={cards.length} canWrite={canWrite} lifted={drag.moving?.number === card.number} dragProps={canWrite ? drag.card(card) : undefined} onOpen={onOpen} onPlace={(to, at) => place(card, lane.id, to, at)} />
                </Fragment>
              ))}
              {spot === cards.length ? <DropLine /> : null}
            </ul>
          );
        })}
      </div>
    </div>
  );
}
