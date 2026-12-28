"use client";

import { useState } from "react";

import { FilterFields } from "@/components/dashboard/spaces/FilterFields";
import { ColumnRows, type ColumnDraft } from "@/components/dashboard/spaces/settings/ColumnRows";
import { InputField, SelectField } from "@/components/dashboard/ui/forms";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { Button } from "@/components/ui/button";
import { LANES_OPTIONS, SPACE_COPY, SPACE_LIMITS, SPACE_SETTINGS_COPY as COPY, TICKET_COPY } from "@/constants/spaces";
import { useRows } from "@/hooks/spaces/useRows";
import { useChangeSpace } from "@/hooks/spaces/useSpaces";
import { showSuccessToast } from "@/lib/toast";
import { spaceService } from "@/services/space.service";
import type { BoardLanes, Space, SpaceBoard, TicketFilter } from "@/types/space";
import { EMPTY_TICKET_FILTER } from "@/utils/spaces";

/** A new board starts with a column for every status. */
export function BoardPanel({ space, board, onClose }: { space: Space; board: SpaceBoard | null; onClose: () => void }) {
  const change = useChangeSpace();
  const columns = useRows<ColumnDraft>(board?.columns ?? space.statuses.map((status) => ({ name: status.name, card_limit: null, statuses: [status.id] })));
  // The board as it is being set up, until it is saved.
  const [name, setName] = useState(board?.name ?? "");
  const [lanes, setLanes] = useState<BoardLanes>(board?.lanes ?? "NONE");
  const [filter, setFilter] = useState<TicketFilter>({ ...EMPTY_TICKET_FILTER, ...board?.filter });
  const missing = space.statuses.filter((status) => !columns.rows.some((column) => column.statuses.includes(status.id)));

  const save = () =>
    change.mutate(
      () => spaceService.saveBoard(space.key, board?.id ?? null, { name: name.trim(), lanes, filter, columns: columns.rows.map((one) => ({ name: one.name.trim(), card_limit: one.card_limit, statuses: one.statuses })) }),
      { onSuccess: () => { showSuccessToast(COPY.saved); onClose(); } }
    );

  const footer = (
    <>
      <Button variant="brand" disabled={!name.trim() || !columns.ready || change.isPending} onClick={save}>{COPY.save}</Button>
      <Button variant="ghost" onClick={onClose}>{TICKET_COPY.cancel}</Button>
    </>
  );
  return (
    <SidePanel open width="xl" title={board ? SPACE_COPY.editBoard : SPACE_COPY.addBoard} onClose={onClose} footer={footer}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField label={COPY.boardName} required value={name} onChange={(text) => setName(text.slice(0, SPACE_LIMITS.boardName))} />
          <SelectField label={COPY.lanes} value={lanes} clearSelectionOnEmptyInput={false} onChange={(next) => { if (next) setLanes(next as BoardLanes); }} options={LANES_OPTIONS} />
        </div>
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-wt-text">{COPY.columns}</h3>
          <ColumnRows statuses={space.statuses} columns={columns} />
          {missing.length > 0 ? <p className="text-sm text-wt-warning">{COPY.notShown(missing.map((status) => status.name).join(", "))}</p> : null}
        </section>
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-wt-text">{COPY.shows}</h3>
          <p className="text-sm text-wt-text-muted">{COPY.showsHint}</p>
          <FilterFields space={space} filter={filter} onChange={setFilter} />
        </section>
      </div>
    </SidePanel>
  );
}
