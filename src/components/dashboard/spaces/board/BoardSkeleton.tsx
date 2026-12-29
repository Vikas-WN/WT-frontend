import { BOARD_COLUMN_CLASS, BOARD_GROUND_CLASS } from "@/components/dashboard/spaces/board/boardLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const COLUMNS = [3, 2, 4, 1];

/** The shape of a board while its cards are on their way, so that nothing jumps when they come. */
export function BoardSkeleton() {
  return (
    <div role="status" aria-busy="true" className="flex gap-3 overflow-hidden">
      {COLUMNS.map((cards, column) => (
        <div key={column} className={cn(BOARD_COLUMN_CLASS, BOARD_GROUND_CLASS, "space-y-2 rounded-xl p-2")}>
          <Skeleton className="m-1 h-5 w-24" />
          {Array.from({ length: cards }, (_, card) => <Skeleton key={card} className="h-24 w-full rounded-lg" />)}
        </div>
      ))}
    </div>
  );
}
