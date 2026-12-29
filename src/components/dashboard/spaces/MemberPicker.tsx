"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

import { SpaceFace } from "@/components/dashboard/spaces/SpaceFace";
import { SpaceName, useSpaceName } from "@/components/dashboard/spaces/SpaceName";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverPortal, PopoverPositioner, PopoverTrigger } from "@/components/ui/popover";
import { PICKER_COPY as COPY } from "@/constants/spaces";
import { useMemberSearch } from "@/hooks/spaces/useMemberSearch";
import { cn } from "@/lib/utils";
import type { Space, SpacePerson } from "@/types/space";

const ROW_CLASS = "flex min-h-9 w-full items-center gap-2 rounded-md px-2 text-left text-sm text-wt-text outline-none hover:bg-wt-surface-3 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-wt-brand aria-selected:bg-wt-brand-soft pointer-coarse:min-h-11";

interface Props {
  space: Space;
  label: string;
  value: SpacePerson | null;
  onChange: (person: SpacePerson | null) => void;
  className?: string;
}

/** Someone of the space who can have tickets: a face and a name to pick, me first. */
export function MemberPicker({ space, label, value, onChange, className }: Props) {
  const nameOf = useSpaceName();
  // UI state: whether the list is open, and the name typed to find someone.
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const { people, incomplete } = useMemberSearch(space, typed, { open });

  function pick(person: SpacePerson | null) {
    if (person?.user_id !== value?.user_id) onChange(person);
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={(next) => { setOpen(next); setTyped(""); }}>
      <PopoverTrigger type="button" aria-label={COPY.pick(label, value ? nameOf(value) : COPY.nobody)} className={cn("flex min-h-9 w-full min-w-0 items-center gap-2 rounded-lg border border-wt-border-hi bg-wt-surface-1 px-2.5 text-left text-sm text-wt-text outline-none hover:border-wt-brand focus-visible:ring-2 focus-visible:ring-wt-brand pointer-coarse:min-h-11", className)}>
        {value ? <SpaceFace person={value} size="xs" card={false} /> : null}
        <span className={cn("min-w-0 flex-1 truncate", !value && "text-wt-text-muted")}>{value ? <SpaceName person={value} /> : COPY.nobody}</span>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-wt-text-muted" />
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverPositioner side="bottom" align="start" sideOffset={4}>
          <PopoverContent className="w-72 max-w-[calc(100vw-2rem)] space-y-2 p-2">
            <Input autoFocus aria-label={COPY.search} placeholder={COPY.search} value={typed} onChange={(event) => setTyped(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && typed && people[0]) { event.preventDefault(); pick(people[0]); } }} />
            <div role="listbox" aria-label={label} className="max-h-64 overflow-y-auto">
              {typed ? null : <button type="button" role="option" aria-selected={!value} onClick={() => pick(null)} className={cn(ROW_CLASS, "text-wt-text-muted")}>{COPY.nobody}</button>}
              {people.map((person) => (
                <button key={person.user_id} type="button" role="option" aria-selected={person.user_id === value?.user_id} onClick={() => pick(person)} className={ROW_CLASS}>
                  <SpaceFace person={person} size="xs" card={false} />
                  <span className="min-w-0 flex-1 truncate"><SpaceName person={person} /></span>
                </button>
              ))}
              {typed && people.length === 0 ? <p className="px-2 py-3 text-sm text-wt-text-muted">{COPY.none}</p> : null}
            </div>
            {incomplete && !typed ? <p className="px-2 text-xs text-wt-text-muted">{COPY.morePeople(space.people_total)}</p> : null}
          </PopoverContent>
        </PopoverPositioner>
      </PopoverPortal>
    </Popover>
  );
}
