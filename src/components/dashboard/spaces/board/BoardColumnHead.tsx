import { SpaceIcon } from "../SpaceIcon";
import { AlertTriangle, Plus } from "lucide-react";

import { BOARD_COLUMN_CLASS } from "@/components/dashboard/spaces/board/boardLayout";
import { Button } from "@/components/ui/button";
import { BOARD_COPY as COPY } from "@/constants/spaces";
import { cn } from "@/lib/utils";
import type { BoardColumn } from "@/types/space";

/** The column's name and how many tickets it holds. Too many is a warning, never a block. */
export function BoardColumnHead({ symbol, column, shown, total, onAdd }: { symbol?: string; column: BoardColumn; shown: number; total: number; onAdd?: () => void }) {
  const over = column.card_limit !== null && total > column.card_limit;
  return (
    <div className={cn(BOARD_COLUMN_CLASS, "px-1")}>
      <div className="flex min-h-7 items-center gap-2">
        <h3 className="truncate text-sm font-semibold text-wt-text"><SpaceIcon value={symbol} /> {column.name}</h3>
        <span title={over ? COPY.over : undefined} className={cn("inline-flex shrink-0 items-center gap-1 rounded-full bg-wt-surface-3 px-2 text-xs tabular-nums text-wt-text-muted", over && "bg-wt-warning-soft font-medium text-wt-warning")}>
          {over ? <AlertTriangle aria-label={COPY.over} className="size-3" /> : null}
          {column.card_limit === null ? total : COPY.limit(total, column.card_limit)}
        </span>
        {onAdd ? <Button variant="ghost" size="icon-sm" className="ml-auto" aria-label={COPY.add(column.name)} onClick={onAdd}><Plus aria-hidden /></Button> : null}
      </div>
      {shown < total ? <p className="text-2xs text-wt-text-muted">{COPY.more(shown, total)}</p> : null}
    </div>
  );
}
