import { Plus } from "lucide-react";

import { RowTools } from "@/components/dashboard/spaces/settings/RowTools";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { SPACE_LIMITS, SPACE_SETTINGS_COPY as COPY } from "@/constants/spaces";
import type { Rows } from "@/hooks/spaces/useRows";
import type { SpaceStatus } from "@/types/space";
import { toggled } from "@/utils/spaces";

export interface ColumnDraft {
  name: string;
  card_limit: number | null;
  statuses: number[];
}

/** The columns of a board. A status can be in one column only, so ticking it here takes it out of the other. */
export function ColumnRows({ statuses, columns }: { statuses: readonly SpaceStatus[]; columns: Rows<ColumnDraft> }) {
  const { rows, set, setAll, add, remove, shift } = columns;
  const tick = (key: string, status: number) =>
    setAll(rows.map((row) => ({ ...row, statuses: row.key === key ? toggled(row.statuses, status) : row.statuses.filter((one) => one !== status) })));
  return (
    <>
      <ul className="space-y-3">
        {rows.map((row, index) => (
          <li key={row.key} className="space-y-2 rounded-lg border border-wt-border p-3">
            <div className="flex flex-wrap items-center gap-2">
              <Input aria-label={COPY.column} value={row.name} maxLength={SPACE_LIMITS.rowName} onChange={(event) => set(row.key, { name: event.target.value })} className="min-w-40 flex-1" />
              <Input type="number" min={1} max={999} aria-label={COPY.limit} title={COPY.limit} placeholder={COPY.limit} value={row.card_limit ?? ""} onChange={(event) => set(row.key, { card_limit: Math.min(999, Math.trunc(Number(event.target.value))) || null })} className="w-28" />
              <RowTools name={row.name} index={index} count={rows.length} onShift={(by) => shift(index, by)} onRemove={() => remove(row.key)} />
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {statuses.map((status) => (
                <label key={status.id} className="flex min-h-7 cursor-pointer items-center gap-1.5 text-sm text-wt-text pointer-coarse:min-h-11">
                  <Checkbox checked={row.statuses.includes(status.id)} onCheckedChange={() => tick(row.key, status.id)} /> {status.name}
                </label>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <Button variant="outline" size="sm" onClick={() => add({ name: "", card_limit: null, statuses: [] })}><Plus aria-hidden /> {COPY.addColumn}</Button>
    </>
  );
}
