"use client";

import { X } from "lucide-react";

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
import type { CertificationItem } from "@/types/kpi";
import { cn } from "@/lib/utils";

/**
 * Every certification in the catalog in one searchable dropdown; pick as many as apply, at once. Chosen ones show as
 * chips (remove with their ×) and are listed underneath, each with its proof link or note (required to submit).
 */
export function CertificationPicker({
  catalog,
  selected,
  proofOf,
  onChange,
  onProof,
  disabled = false,
}: {
  catalog: readonly CertificationItem[];
  selected: readonly number[];
  proofOf: (id: number) => string;
  onChange: (ids: number[]) => void;
  onProof: (id: number, proof: string) => void;
  disabled?: boolean;
}) {
  const anchor = useComboboxAnchor();
  const nameOf = new Map(catalog.map((c) => [String(c.id), c.name]));
  const items = catalog.map((c) => String(c.id));
  const value = selected.map(String).filter((id) => nameOf.has(id));

  return (
    <div className="space-y-3">
      <Combobox
        multiple
        items={items}
        value={value}
        onValueChange={(next: string[]) => onChange(next.map(Number))}
        itemToStringLabel={(id: string) => nameOf.get(id) ?? id}
        disabled={disabled}
      >
        <ComboboxChips ref={anchor} className="min-h-11 rounded-xl border-wt-border bg-wt-surface-2/50 px-2 py-1.5">
          <ComboboxValue>
            {(ids: string[]) =>
              ids.map((id) => (
                <ComboboxChip key={id} className="h-7 rounded-lg bg-[var(--wt-brand-soft)] px-2 text-xs text-wt-text">
                  {nameOf.get(id) ?? id}
                </ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxChipsInput
            placeholder={value.length ? "Add another…" : "Search and select certifications"}
            aria-label="Certifications"
            className="h-7 bg-transparent px-1 text-sm text-wt-text placeholder:text-wt-text-faint"
          />
          <ComboboxTrigger aria-label="Show all certifications" className="ml-auto rounded-md p-1 text-wt-text-muted hover:bg-wt-surface-3 hover:text-wt-text" />
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>No certification matches.</ComboboxEmpty>
          <ComboboxList>
            {(id: string) => (
              <ComboboxItem key={id} value={id}>
                {nameOf.get(id) ?? id}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>

      {value.length > 0 ? (
        <ul className="space-y-2" aria-label="Selected certifications">
          {value.map((id) => {
            const name = nameOf.get(id) ?? id;
            const missingProof = proofOf(Number(id)).trim().length === 0;
            return (
              <li key={id} className="flex flex-col gap-1.5 rounded-xl border border-wt-border bg-wt-surface-2/40 p-2.5 sm:flex-row sm:items-center">
                <span className="line-clamp-2 min-w-0 flex-1 text-sm font-medium leading-snug text-wt-text sm:max-w-[40%]" title={name}>{name}</span>
                <input
                  type="text"
                  value={proofOf(Number(id))}
                  onChange={(e) => onProof(Number(id), e.target.value)}
                  placeholder="Proof — a link or note (required)"
                  aria-label={`Proof for ${name}`}
                  aria-required
                  aria-invalid={missingProof}
                  disabled={disabled}
                  className={cn(
                    "min-w-0 flex-1 rounded-lg border bg-wt-surface-1 px-3 py-1.5 text-sm text-wt-text placeholder:text-wt-text-faint focus:border-[var(--wt-brand)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--wt-brand)]/25",
                    missingProof ? "border-amber-500/60" : "border-wt-border"
                  )}
                />
                <button
                  type="button"
                  onClick={() => onChange(value.filter((v) => v !== id).map(Number))}
                  disabled={disabled}
                  aria-label={`Remove ${name}`}
                  className="self-end rounded-md p-1 text-wt-text-muted hover:bg-wt-surface-3 hover:text-wt-text sm:self-auto"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
