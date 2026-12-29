"use client";

import { useId, useState } from "react";

import { Input } from "@/components/ui/input";
import { MAX_ESTIMATE, SPRINT_COPY as COPY } from "@/constants/spaces";
import { parseEstimate } from "@/utils/sprints";

/** How big a ticket is, in points. Saved on Enter or when leaving the field; anything that is no estimate says so and changes nothing. */
export function EstimateField({ value, onChange }: { value: number | null; onChange: (points: number | null) => void }) {
  const id = useId();
  // What is being typed; null while the saved value is shown.
  const [typed, setTyped] = useState<string | null>(null);
  const points = typed === null ? value : parseEstimate(typed, MAX_ESTIMATE);
  const wrong = points === undefined;

  function save() {
    if (typed === null || points === undefined) return;
    if (points !== value) onChange(points);
    setTyped(null);
  }

  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-wt-text">{COPY.estimate}</label>
      <Input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        placeholder={COPY.noEstimate}
        value={typed ?? (value === null ? "" : String(value))}
        aria-invalid={wrong || undefined}
        aria-describedby={wrong ? `${id}-hint` : undefined}
        onChange={(event) => setTyped(event.target.value)}
        onBlur={save}
        onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); save(); } }}
      />
      {wrong ? <p id={`${id}-hint`} role="alert" className="text-xs text-wt-danger">{COPY.estimateHint}</p> : null}
    </div>
  );
}
