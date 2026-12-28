"use client";

import { useId, useRef } from "react";
import { ChevronsUpDown, X } from "lucide-react";
import { ManagerPickerList } from "@/components/dashboard/leave/ManagerPickerList";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverPortal, PopoverPositioner, PopoverTrigger } from "@/components/ui/popover";
import { RequiredMark } from "@/components/ui/required-mark";
import { MANAGER_PICKER_COPY as COPY } from "@/constants/managerPicker";
import { useManagerPicker } from "@/hooks/leave/useManagerPicker";

type ManagerPickerProps = Parameters<typeof useManagerPicker>[0] & {
  label: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  /** Lets an address be typed when the person is not in the list. */
  allowManual?: boolean;
};

/** Chooses who a request goes to. The chosen people stand under the field, each with its own remove button. */
export function ManagerPicker({ label, required = false, disabled = false, id, allowManual = false, ...params }: ManagerPickerProps) {
  const picker = useManagerPicker(params);
  const ownId = useId();
  const fieldId = id ?? ownId;
  const labelId = `${fieldId}-label`;
  const searchRef = useRef<HTMLInputElement>(null);

  return (
    <div className="min-w-0 space-y-1.5">
      <label id={labelId} htmlFor={fieldId} className="block text-sm font-medium text-wt-text">{label}{required ? <> <RequiredMark /></> : null}</label>
      {picker.failed ? (
        <p id={fieldId} tabIndex={-1} className="flex min-h-[var(--wt-control)] flex-wrap items-center gap-2 text-sm text-wt-danger" role="alert">
          {COPY.failed}
          <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={picker.retry}>{COPY.retry}</Button>
        </p>
      ) : (
        <Popover onOpenChange={(open) => { if (!open) picker.setQuery(""); }}>
          <PopoverTrigger id={fieldId} disabled={disabled} className="flex h-[var(--wt-control)] w-full items-center justify-between gap-2 rounded-lg border border-wt-border-strong bg-wt-surface-1 px-3 text-left text-sm text-wt-text-muted hover:bg-wt-surface-2 disabled:cursor-not-allowed disabled:opacity-50">
            {picker.chosen.length ? COPY.add : COPY.choose}
            <ChevronsUpDown className="size-4 shrink-0 text-wt-text-faint" aria-hidden />
          </PopoverTrigger>
          <PopoverPortal>
            <PopoverPositioner align="start" sideOffset={4}>
              <PopoverContent initialFocus={searchRef} aria-labelledby={labelId} className="w-[max(var(--anchor-width),18rem)]">
                <ManagerPickerList picker={picker} label={label} searchRef={searchRef} disabled={disabled} allowManual={allowManual} />
              </PopoverContent>
            </PopoverPositioner>
          </PopoverPortal>
        </Popover>
      )}
      {picker.chosen.length ? (
        <ul aria-label={COPY.selected(label)} className="flex flex-wrap gap-1.5 pt-0.5">
          {picker.chosen.map(({ email, name }) => (
            <li key={email} className="flex max-w-full min-w-0 items-center rounded-lg border border-wt-border bg-wt-surface-2 pl-2 text-sm text-wt-text">
              <span className="truncate" title={email}>{name}</span>
              <button type="button" disabled={disabled} aria-label={COPY.remove(name)} onClick={() => picker.toggle(email)} className="grid size-7 shrink-0 cursor-pointer place-items-center text-wt-text-muted hover:text-wt-text disabled:cursor-not-allowed">
                <X className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
