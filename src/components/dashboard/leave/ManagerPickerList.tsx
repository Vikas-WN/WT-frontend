"use client";

import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { type RefObject, useId, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { MANAGER_PICKER_COPY as COPY } from "@/constants/managerPicker";
import type { ManagerPickerModel } from "@/hooks/leave/useManagerPicker";

type ManagerPickerListProps = {
  picker: ManagerPickerModel;
  label: string;
  searchRef: RefObject<HTMLInputElement | null>;
  disabled: boolean;
  allowManual: boolean;
};

/** What opens under the manager field: a search box and the people to tick. */
export function ManagerPickerList({ picker, label, searchRef, disabled, allowManual }: ManagerPickerListProps) {
  return (
    <>
      <div className="border-b border-wt-border p-2">
        <Input ref={searchRef} type="search" autoComplete="off" value={picker.query} placeholder={COPY.search} aria-label={COPY.search} onChange={(event) => picker.setQuery(event.target.value)} />
      </div>
      {picker.loading && !picker.options.length ? (
        <div role="status" aria-label={COPY.loading} className="space-y-2 p-3"><Skeleton className="h-8 w-full" /><Skeleton className="h-8 w-3/4" /></div>
      ) : picker.options.length ? (
        <ul aria-label={label} className="max-h-60 overflow-y-auto p-1">
          {picker.options.map((option) => (
            <li key={option.email}>
              <label className="flex min-h-9 cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm hover:bg-wt-surface-2">
                <Checkbox checked={picker.isChosen(option.email)} disabled={disabled} onCheckedChange={() => picker.toggle(option.email)} />
                <PersonFace name={option.name?.trim() || option.email} who={personKey({ email: option.email })} card={false} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-wt-text">{option.name?.trim() || option.email}</span>
                  <span className="block truncate text-xs text-wt-text-muted">{option.email}{option.project_name ? ` · ${option.project_name}` : ""}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      ) : (
        <div className="space-y-3 p-3">
          <p role="status" className="text-sm text-wt-text-muted">{COPY.none}</p>
          {allowManual ? <ManualEmail disabled={disabled} onAdd={picker.addByHand} /> : null}
        </div>
      )}
    </>
  );
}

function ManualEmail({ disabled, onAdd }: { disabled: boolean; onAdd: (value: string) => boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const add = () => {
    if (inputRef.current && onAdd(inputRef.current.value)) inputRef.current.value = "";
  };
  return (
    <div className="space-y-1.5 border-t border-wt-border pt-3">
      <label htmlFor={id} className="text-sm font-medium text-wt-text">{COPY.manualLabel}</label>
      <div className="flex gap-2">
        <Input ref={inputRef} id={id} type="email" autoComplete="off" disabled={disabled} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); add(); } }} />
        <Button type="button" variant="outline" disabled={disabled} onClick={add}>{COPY.manualAdd}</Button>
      </div>
    </div>
  );
}
