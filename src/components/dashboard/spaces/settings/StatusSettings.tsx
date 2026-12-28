"use client";

import { SymbolPicker } from "./SymbolPicker";
import { StatusMark } from "../TicketMarks";
import { Plus } from "lucide-react";
import { useState } from "react";

import { MoveRules } from "@/components/dashboard/spaces/settings/MoveRules";
import { RowTools } from "@/components/dashboard/spaces/settings/RowTools";
import { SettingsCard } from "@/components/dashboard/spaces/settings/SettingsCard";
import { DropdownSelect } from "@/components/dashboard/ui/DropdownSelect";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { SPACE_LIMITS, SPACE_SETTINGS_COPY as COPY, STATUS_CATEGORY_OPTIONS } from "@/constants/spaces";
import { useChangeSpace } from "@/hooks/spaces/useSpaces";
import { useRows } from "@/hooks/spaces/useRows";
import { showSuccessToast } from "@/lib/toast";
import { spaceService } from "@/services/space.service";
import type { Space, SpaceStatus, StatusCategory } from "@/types/space";
import { movePair, movesAsPlaces } from "@/utils/spaces";

export function StatusSettings({ space }: { space: Space }) {
  const change = useChangeSpace();
  const { rows, set, add, remove, shift, ready } = useRows<Omit<SpaceStatus, "id"> & { id?: number }>(space.statuses);
  // The allowed moves as pairs of rows, until they are saved.
  const [restrict, setRestrict] = useState(space.restrict_moves);
  const [allowed, setAllowed] = useState<ReadonlySet<string>>(() => new Set(space.moves.map(([from, to]) => movePair(String(from), String(to)))));

  /** Starts from "everything is allowed", so turning it on blocks nobody: you take away what you don't want. */
  function turnRestrict(on: boolean) {
    setRestrict(on);
    if (on && movesAsPlaces(rows, allowed).length === 0) setAllowed(new Set(rows.flatMap((from) => rows.filter((to) => to !== from).map((to) => movePair(from.key, to.key)))));
  }

  const save = () =>
    change.mutate(
      () => spaceService.setWorkflow(space.key, { statuses: rows.map(({ id, name, category, symbol }) => ({ id, symbol: symbol ?? null, name: name.trim(), category })), restrict_moves: restrict, moves: movesAsPlaces(rows, allowed) }),
      { onSuccess: () => showSuccessToast(COPY.saved) }
    );

  return (
    <SettingsCard title={COPY.statuses} hint={COPY.statusesHint} onSave={save} disabled={!ready || change.isPending}>
      <ul className="space-y-2">
        {rows.map((row, index) => (
          <li key={row.key} className="flex flex-wrap items-center gap-3 rounded-xl bg-wt-surface-2 p-3">
            <SymbolPicker label={`Icon for ${row.name || "new status"}`} value={row.symbol} onChange={(symbol) => set(row.key, { symbol: symbol || null })} />
            <Input aria-label={COPY.name} value={row.name} maxLength={SPACE_LIMITS.rowName} onChange={(event) => set(row.key, { name: event.target.value })} className="min-w-40 flex-1" />
            <div className="w-40"><DropdownSelect aria-label={COPY.kind} value={row.category} clearSelectionOnEmptyInput={false} showClear={false} onChange={(kind) => { if (kind) set(row.key, { category: kind as StatusCategory }); }} options={STATUS_CATEGORY_OPTIONS} /></div>
            <div className="hidden w-36 truncate lg:block"><StatusMark status={{ ...row, id: row.id ?? 0 }} /></div>
            <RowTools name={row.name} index={index} count={rows.length} onShift={(by) => shift(index, by)} onRemove={() => remove(row.key)} />
          </li>
        ))}
      </ul>
      <Button variant="outline" size="sm" onClick={() => add({ name: "", category: "DOING" })}><Plus aria-hidden /> {COPY.addStatus}</Button>
      <label className="flex cursor-pointer items-start gap-2 text-sm">
        <Checkbox checked={restrict} onCheckedChange={turnRestrict} className="mt-0.5" />
        <span><span className="block font-medium text-wt-text">{COPY.restrict}</span><span className="text-wt-text-muted">{COPY.restrictHint}</span></span>
      </label>
      {restrict ? <MoveRules rows={rows} allowed={allowed} onChange={setAllowed} /> : null}
    </SettingsCard>
  );
}
