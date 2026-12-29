"use client";

import { Bookmark, Trash2 } from "lucide-react";
import { useState } from "react";

import { InputField } from "@/components/dashboard/ui/forms";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverPortal, PopoverPositioner, PopoverTrigger } from "@/components/ui/popover";
import { FILTER_COPY as COPY, SPACE_LIMITS } from "@/constants/spaces";
import { useChangeSpace } from "@/hooks/spaces/useSpaces";
import { showSuccessToast } from "@/lib/toast";
import { spaceService } from "@/services/space.service";
import type { Space, TicketFilter } from "@/types/space";
import { EMPTY_TICKET_FILTER, isFiltered } from "@/utils/spaces";

/** Filters to use again: my own, and the ones shared with the space. */
export function SavedFilterMenu({ space, filter, onPick }: { space: Space; filter: TicketFilter; onPick: (filter: TicketFilter) => void }) {
  const change = useChangeSpace();
  // The name being typed for a new filter, and whether it is for everyone.
  const [name, setName] = useState("");
  const [shared, setShared] = useState(false);

  const save = () =>
    change.mutate(() => spaceService.saveFilter(space.key, { name: name.trim(), shared, filter }), {
      onSuccess: () => {
        setName("");
        setShared(false);
        showSuccessToast(COPY.savedDone);
      },
    });

  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}><Bookmark aria-hidden /> {COPY.saved}</PopoverTrigger>
      <PopoverPortal>
        <PopoverPositioner side="bottom" align="start" sideOffset={6}>
          <PopoverContent className="w-80 max-w-[calc(100vw-2rem)] space-y-3 p-3 text-sm">
            {space.filters.length === 0 ? <p className="text-wt-text-muted">{COPY.none}</p> : null}
            <ul className="max-h-60 overflow-y-auto">
              {space.filters.map((one) => (
                <li key={one.id} className="flex items-center gap-1">
                  <button type="button" onClick={() => onPick({ ...EMPTY_TICKET_FILTER, ...one.filter })} className="flex min-h-8 min-w-0 flex-1 items-center gap-2 rounded-md px-2 text-left text-wt-text outline-none hover:bg-wt-surface-3 focus-visible:ring-2 focus-visible:ring-wt-brand pointer-coarse:min-h-11">
                    <span className="truncate">{one.name}</span>
                    {one.shared ? <span className="ml-auto shrink-0 text-xs text-wt-text-muted">{COPY.shared}</span> : null}
                  </button>
                  {one.mine || space.role === "ADMIN" ? (
                    <Button variant="ghost" size="icon-sm" aria-label={COPY.remove(one.name)} disabled={change.isPending} onClick={() => change.mutate(() => spaceService.removeFilter(space.key, one.id))}><Trash2 aria-hidden /></Button>
                  ) : null}
                </li>
              ))}
            </ul>
            {isFiltered(filter) ? (
              <form className="space-y-2 border-t border-wt-border pt-3" onSubmit={(event) => { event.preventDefault(); if (name.trim()) save(); }}>
                <InputField label={COPY.name} value={name} onChange={(text) => setName(text.slice(0, SPACE_LIMITS.boardName))} />
                {space.role !== "VIEWER" && !space.as_client ? <label className="flex cursor-pointer items-center gap-2"><Checkbox checked={shared} onCheckedChange={setShared} /> {COPY.share}</label> : null}
                <Button type="submit" variant="brand" size="sm" disabled={!name.trim() || change.isPending}>{COPY.save}</Button>
              </form>
            ) : <p className="border-t border-wt-border pt-3 text-xs text-wt-text-muted">{COPY.saveHint}</p>}
          </PopoverContent>
        </PopoverPositioner>
      </PopoverPortal>
    </Popover>
  );
}
