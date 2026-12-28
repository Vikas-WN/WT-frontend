"use client";

import { MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { BOARD_COPY as COPY } from "@/constants/spaces";
import type { BoardColumn, Space, SpaceBoard, TicketCard } from "@/types/space";
import { statusInColumn, ticketName } from "@/utils/spaces";

/** Everything dragging does, for a finger, the keyboard and a screen reader. */
export function CardMenu({ space, board, card, index, count, onPlace }: { space: Space; board: SpaceBoard; card: TicketCard; index: number; count: number; onPlace: (column: BoardColumn, index: number) => void }) {
  const own = board.columns.find((column) => column.statuses.includes(card.status_id));
  const others = board.columns.filter((column) => column !== own && column.statuses.length > 0);
  return (
    <Menu>
      <MenuTrigger render={<Button variant="ghost" size="icon-xs" aria-label={COPY.actions(ticketName(space.key, card.number))} className="relative z-[1] -mr-1.5 -mt-1 opacity-0 focus-visible:opacity-100 group-hover:opacity-100 aria-expanded:opacity-100 pointer-coarse:opacity-100" />}>
        <MoreHorizontal aria-hidden />
      </MenuTrigger>
      <MenuContent>
        <p className="px-2 py-1 text-xs font-medium text-wt-text-muted">{COPY.moveTo}</p>
        {others.map((column) => {
          const allowed = statusInColumn(space, column, card.status_id) !== null;
          return <MenuItem key={column.id} disabled={!allowed} title={allowed ? undefined : COPY.notAllowed} onClick={() => onPlace(column, Number.MAX_SAFE_INTEGER)}>{column.name}</MenuItem>;
        })}
        {own && count > 1 ? (
          <>
            <MenuSeparator />
            <MenuItem disabled={index === 0} onClick={() => onPlace(own, 0)}>{COPY.top}</MenuItem>
            <MenuItem disabled={index === 0} onClick={() => onPlace(own, index - 1)}>{COPY.up}</MenuItem>
            <MenuItem disabled={index === count - 1} onClick={() => onPlace(own, index + 2)}>{COPY.down}</MenuItem>
            <MenuItem disabled={index === count - 1} onClick={() => onPlace(own, count)}>{COPY.bottom}</MenuItem>
          </>
        ) : null}
      </MenuContent>
    </Menu>
  );
}
