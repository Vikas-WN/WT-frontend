import { Fragment } from "react";

import { BoardCard } from "@/components/dashboard/spaces/board/BoardCard";
import { BOARD_COLUMN_CLASS, BOARD_GROUND_CLASS } from "@/components/dashboard/spaces/board/boardLayout";
import { QuickAdd } from "@/components/dashboard/spaces/QuickAdd";
import { SpaceFace } from "@/components/dashboard/spaces/SpaceFace";
import { SpaceName } from "@/components/dashboard/spaces/SpaceName";
import { BOARD_COPY as COPY } from "@/constants/spaces";
import { listId, type BoardApi } from "@/hooks/spaces/useBoard";
import { cn } from "@/lib/utils";
import type { Space, SpaceBoard } from "@/types/space";
import { cardsIn, sprintOfBoard, statusInColumn, type Lane } from "@/utils/spaces";

/** Where the card would land. It takes no space: a line that pushed the cards would move them away under the pointer. */
export const DropLine = () => (
  <li aria-hidden className="pointer-events-none relative !m-0 h-0 list-none">
    <span className="absolute inset-x-0 -top-[5px] z-10 h-0.5 rounded-full bg-wt-brand" />
  </li>
);

/** One row of the board: a person, a priority, an epic, or everything. */
export function BoardLane({ space, board, lane, api, canWrite }: { space: Space; board: SpaceBoard; lane: Lane; api: BoardApi; canWrite: boolean }) {
  const { drag, actions } = api;
  const mine = drag.moving !== null && lane.cards.some((card) => card.number === drag.moving?.number);
  return (
    <div className={cn("flex min-w-max flex-col", lane.label ? "pt-3" : "flex-1")}>
      {lane.label ? (
        <h4 className="sticky left-0 flex w-fit items-center gap-2 px-1 pb-2 text-sm font-medium text-wt-text">
          {lane.person ? <SpaceFace person={lane.person} size="xs" /> : null}
          {lane.person ? <SpaceName person={lane.person} /> : lane.label} <span className="font-normal tabular-nums text-wt-text-muted">{lane.cards.length}</span>
        </h4>
      ) : null}
      <div className="flex flex-1 gap-3">
        {board.columns.map((column) => {
          const cards = cardsIn(column, lane.cards);
          const id = listId(lane.id, column.id);
          const allowed = mine && drag.moving !== null && statusInColumn(space, column, drag.moving.status_id) !== null;
          const spot = drag.spot?.list === id ? drag.spot.index : null;
          return (
            <ul
              key={column.id}
              aria-label={COPY.lane(lane.label ? `${column.name}, ${lane.label}` : column.name, cards.length)}
              {...drag.list(id, allowed)}
              className={cn(BOARD_COLUMN_CLASS, BOARD_GROUND_CLASS, "space-y-2 px-2 pb-2 transition-[background-color,opacity] duration-150 motion-reduce:transition-none", lane.label ? "min-h-16 rounded-xl pt-2" : "rounded-b-xl", drag.moving && !allowed && "opacity-50", spot !== null && "bg-wt-brand-soft dark:bg-wt-brand-soft")}
            >
              {cards.map((card, index) => (
                <Fragment key={card.number}>
                  {spot === index ? <DropLine /> : null}
                  <BoardCard space={space} board={board} card={card} index={index} count={cards.length} canWrite={canWrite} lifted={drag.moving?.number === card.number} actions={actions} />
                </Fragment>
              ))}
              {spot === cards.length ? <DropLine /> : null}
              {canWrite && !lane.label && column.statuses.length > 0 ? (
                <li className="sticky bottom-0 bg-inherit pb-1"><QuickAdd space={space} status={column.statuses[0]} sprint={sprintOfBoard(space, board)} label={COPY.add(column.name)} /></li>
              ) : null}
            </ul>
          );
        })}
      </div>
    </div>
  );
}
