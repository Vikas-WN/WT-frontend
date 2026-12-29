import { AlertTriangle } from "lucide-react";

import { BOARD_COLUMN_CLASS, BOARD_GROUND_CLASS } from "@/components/dashboard/spaces/board/boardLayout";
import { SpaceIcon } from "@/components/dashboard/spaces/SpaceIcon";
import { BOARD_COPY as COPY } from "@/constants/spaces";
import { cn } from "@/lib/utils";
import type { BoardColumn } from "@/types/space";

/** The column's name and how many tickets it holds. Too many is a warning, never a block. */
export function BoardColumnHead({ symbol, column, shown, total, joined }: { symbol?: string; column: BoardColumn; shown: number; total: number; joined: boolean }) {
  const over = column.card_limit !== null && total > column.card_limit;
  return (
    <div className={cn(BOARD_COLUMN_CLASS, BOARD_GROUND_CLASS, "px-3 py-2.5", joined ? "rounded-t-xl" : "rounded-xl")}>
      <div className="flex items-center gap-2">
        <SpaceIcon value={symbol} />
        <h3 className="truncate text-sm font-semibold text-wt-text">{column.name}</h3>
        <span title={over ? COPY.over : undefined} className={cn("inline-flex shrink-0 items-center gap-1 text-sm tabular-nums text-wt-text-muted", over && "rounded-full bg-wt-warning-soft px-2 font-medium text-wt-warning")}>
          {over ? <AlertTriangle role="img" aria-label={COPY.over} className="size-3" /> : null}
          {column.card_limit === null ? total : COPY.limit(total, column.card_limit)}
        </span>
      </div>
      {shown < total ? <p className="mt-0.5 text-2xs text-wt-text-muted">{COPY.more(shown, total)}</p> : null}
    </div>
  );
}
