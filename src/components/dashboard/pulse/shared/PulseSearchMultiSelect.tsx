"use client";

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";

export interface MultiSelectOption {
  value: string;
  label: string;
  /** A second line in the list, e.g. an employee id. */
  hint?: string;
}

/**
 * A long list (every project, every manager) in one searchable dropdown: type to filter, pick as many as allowed,
 * remove a pick with its chip's ×. With `max`, picks beyond it are ignored and the field says so.
 */
export function PulseSearchMultiSelect({
  options,
  value,
  onChange,
  label,
  placeholder,
  emptyText,
  max,
  disabled = false,
}: {
  options: readonly MultiSelectOption[];
  value: readonly string[];
  onChange: (next: string[]) => void;
  /** Accessible name of the field. */
  label: string;
  placeholder: string;
  emptyText: string;
  max?: number;
  disabled?: boolean;
}) {
  const anchor = useComboboxAnchor();
  const byValue = new Map(options.map((o) => [o.value, o]));
  const selected = value.filter((v) => byValue.has(v));
  const full = max != null && selected.length >= max;

  return (
    <Combobox
      multiple
      items={options.map((o) => o.value)}
      value={selected}
      onValueChange={(next: string[]) => onChange(max != null ? next.slice(0, max) : next)}
      itemToStringLabel={(v: string) => byValue.get(v)?.label ?? v}
      disabled={disabled}
    >
      <ComboboxChips ref={anchor} className="min-h-11 rounded-xl border-wt-border bg-wt-surface-2/50 px-2 py-1.5">
        <ComboboxValue>
          {(picked: string[]) =>
            picked.map((v) => (
              <ComboboxChip key={v} className="h-auto min-h-7 max-w-full rounded-lg bg-[var(--wt-brand-soft)] px-2 py-1 text-xs text-wt-text">
                <span className="min-w-0 [overflow-wrap:anywhere]">{byValue.get(v)?.label ?? v}</span>
              </ComboboxChip>
            ))
          }
        </ComboboxValue>
        <ComboboxChipsInput
          placeholder={full ? `Up to ${max} — remove one to change` : selected.length ? "Add another…" : placeholder}
          aria-label={label}
          className="h-7 min-w-32 flex-1 bg-transparent px-1 text-sm text-wt-text placeholder:text-wt-text-faint"
        />
        <ComboboxTrigger aria-label={`Show all: ${label}`} className="ml-auto rounded-md p-1 text-wt-text-muted hover:bg-wt-surface-3 hover:text-wt-text" />
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>{emptyText}</ComboboxEmpty>
        <ComboboxList>
          {(v: string) => {
            const option = byValue.get(v);
            const blocked = full && !selected.includes(v);
            return (
              <ComboboxItem key={v} value={v} disabled={blocked}>
                <span className="min-w-0">
                  <span className="block [overflow-wrap:anywhere]">{option?.label ?? v}</span>
                  {option?.hint ? <span className="block text-xs text-wt-text-faint">{option.hint}</span> : null}
                </span>
              </ComboboxItem>
            );
          }}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
