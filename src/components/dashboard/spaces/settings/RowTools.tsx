import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SPACE_SETTINGS_COPY as COPY } from "@/constants/spaces";

/** Up, down and away, for one line of a list. */
export function RowTools({ name, index, count, onShift, onRemove }: { name: string; index: number; count: number; onShift: (by: -1 | 1) => void; onRemove: () => void }) {
  const label = name.trim() || COPY.newRow;
  return (
    <div className="flex shrink-0">
      <Button type="button" variant="ghost" size="icon-sm" disabled={index === 0} aria-label={COPY.up(label)} onClick={() => onShift(-1)}><ArrowUp aria-hidden /></Button>
      <Button type="button" variant="ghost" size="icon-sm" disabled={index === count - 1} aria-label={COPY.down(label)} onClick={() => onShift(1)}><ArrowDown aria-hidden /></Button>
      <Button type="button" variant="ghost" size="icon-sm" disabled={count === 1} aria-label={COPY.remove(label)} onClick={onRemove}><Trash2 aria-hidden /></Button>
    </div>
  );
}
