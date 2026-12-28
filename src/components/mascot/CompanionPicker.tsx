"use client";

import { Check } from "lucide-react";
import { COMPANIONS, type CompanionId } from "@/constants/companions";
import { PET_COPY } from "@/constants/petCopy";
import { usePetCharacter, usePetEnabled } from "@/lib/petPreference";
import { cn } from "@/lib/utils";
import { Companion } from "./Companion";

type CompanionChoicesProps = {
  compact?: boolean;
  onChoose?: () => void;
};

/** Static portraits keep the six options inexpensive even with the live companion on screen. */
export function CompanionChoices({ compact = false, onChoose }: CompanionChoicesProps) {
  const [selected, select] = usePetCharacter();
  const [enabled, setEnabled] = usePetEnabled();
  function choose(id: CompanionId) {
    select(id);
    if (!enabled) setEnabled(true);
    onChoose?.();
  }

  return (
    <div
      role="group"
      aria-label={PET_COPY.switch}
      className={cn("grid", compact ? "grid-cols-3 gap-1" : "grid-cols-2 gap-2 @[26rem]:grid-cols-3 @[54rem]:grid-cols-6")}
    >
      {COMPANIONS.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={enabled && selected === item.id}
          aria-label={item.name}
          onClick={() => choose(item.id)}
          className={cn(
            "relative flex min-w-0 cursor-pointer flex-col items-center rounded-xl border text-center transition-colors",
            compact ? "gap-1 py-2 text-[11px]" : "gap-1.5 px-1 py-4 text-sm",
            enabled && selected === item.id
              ? "border-wt-brand bg-wt-brand-soft text-wt-brand"
              : "text-wt-text hover:bg-wt-surface-2",
            (!enabled || selected !== item.id) && (compact ? "border-transparent" : "border-wt-border")
          )}
        >
          {enabled && selected === item.id && (
            <Check className={cn("absolute", compact ? "right-1 top-1 size-3" : "right-2 top-2 size-4")} aria-hidden />
          )}
          <Companion character={item.id} size={compact ? 44 : 78} animate={false} />
          <span className="max-w-full font-semibold [overflow-wrap:anywhere]">{item.name}</span>
          {!compact && <span className="text-xs text-wt-text-muted">{item.action}</span>}
        </button>
      ))}
    </div>
  );
}

export function CompanionPicker() {
  return (
    <section id="settings-companions" className="@container rounded-xl border border-wt-border bg-wt-surface-1 p-4 sm:p-6">
      <h3 className="text-sm font-semibold text-wt-text">{PET_COPY.pickerTitle}</h3>
      <p className="mt-1 mb-4 max-w-prose text-xs leading-relaxed text-wt-text-muted">{PET_COPY.pickerHint}</p>
      <CompanionChoices />
    </section>
  );
}
