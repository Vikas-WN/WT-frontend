import { Checkbox } from "@/components/ui/checkbox";
import { SPACE_SETTINGS_COPY as COPY } from "@/constants/spaces";
import { movePair } from "@/utils/spaces";

interface Props {
  rows: readonly { key: string; name: string }[];
  allowed: ReadonlySet<string>;
  onChange: (allowed: ReadonlySet<string>) => void;
}

/** From each status, the ones a ticket may go to. */
export function MoveRules({ rows, allowed, onChange }: Props) {
  function toggle(pair: string) {
    const next = new Set(allowed);
    if (!next.delete(pair)) next.add(pair);
    onChange(next);
  }
  return (
    <div className="space-y-2 rounded-lg bg-wt-surface-2 p-3">
      {rows.map((from) => (
        <fieldset key={from.key} className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <legend className="float-left mr-2 text-wt-text-muted">{COPY.movesFrom} <strong className="font-medium text-wt-text">{from.name || COPY.newRow}</strong> {COPY.movesTo}</legend>
          {rows.filter((to) => to.key !== from.key).map((to) => (
            <label key={to.key} className="flex min-h-7 cursor-pointer items-center gap-1.5 text-wt-text pointer-coarse:min-h-11">
              <Checkbox checked={allowed.has(movePair(from.key, to.key))} onCheckedChange={() => toggle(movePair(from.key, to.key))} /> {to.name || COPY.newRow}
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}
