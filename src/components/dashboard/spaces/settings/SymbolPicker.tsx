"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

import { Popover, PopoverContent, PopoverPortal, PopoverPositioner, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { marks, SpaceIcon } from "@/components/dashboard/spaces/SpaceIcon";
import { SYMBOL_COPY as COPY } from "@/constants/spaces";

export function SymbolPicker({ label, value, onChange }: { label: string; value?: string | null; onChange: (symbol: string) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const matches = marks.filter(([, name]) => name.toLowerCase().includes(query.trim().toLowerCase()));
  function choose(key: string) {
    onChange(key);
    setOpen(false);
  }
  const current = marks.find(([key]) => key === value);
  return (
    <Popover open={open} onOpenChange={(next) => { setOpen(next); setQuery(""); }}>
      <PopoverTrigger type="button" aria-label={label + ", " + (current?.[1] ?? COPY.auto)}
        className="inline-flex h-9 min-w-24 shrink-0 items-center justify-between gap-2 rounded-lg border border-wt-border-hi bg-wt-surface-1 px-3 text-sm font-medium text-wt-text hover:border-wt-brand">
        {current ? <SpaceIcon value={current[0]} /> : COPY.auto} <ChevronDown aria-hidden size={14} />
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverPositioner sideOffset={6}>
          <PopoverContent className="w-72 max-w-[90vw] space-y-3 p-3 text-sm text-wt-text">
            <PopoverTitle className="font-semibold">{label}</PopoverTitle>
            <input aria-label={COPY.search} placeholder={COPY.search} value={query} onChange={(event) => setQuery(event.target.value)}
              className="w-full rounded-md border border-wt-border-hi bg-wt-surface-2 px-3 py-2" />
            <div className="grid grid-cols-6 gap-1">
              {matches.map(([key, name]) => (
                <button key={key} type="button" title={name} aria-label={name} aria-pressed={value === key} onClick={() => choose(key)}
                  className="grid aspect-square cursor-pointer place-items-center rounded-lg hover:bg-wt-surface-2 aria-pressed:bg-wt-surface-2 aria-pressed:ring-2 aria-pressed:ring-wt-brand [&_svg]:size-5">
                  <SpaceIcon value={key} />
                </button>
              ))}
            </div>
            {!matches.length && <p role="status">{COPY.none}</p>}
            <button type="button" onClick={() => choose("")} className="w-full cursor-pointer border-t border-wt-border pt-2 text-left font-medium text-wt-brand">{COPY.useAuto}</button>
          </PopoverContent>
        </PopoverPositioner>
      </PopoverPortal>
    </Popover>
  );
}
