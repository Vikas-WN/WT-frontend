"use client";

import { Award, Check, Crown, Star, Users } from "lucide-react";

import { RECOGNITION_TYPES, type RecognitionType } from "@/constants/pulseRecognitions";
import { cn } from "@/lib/utils";
import type { RecognitionClaim } from "@/types/kpi";

const ICON: Record<RecognitionType, typeof Award> = {
  SPOT_AWARD: Star,
  MVP: Award,
  SUPER_SQUAD: Users,
  EMPLOYEE_OF_THE_YEAR: Crown,
};

/** Which recognitions the employee received this month: tap any number of the four. Each one picked adds to the
 *  recognition bonus once. Nothing else is asked (product decision, 2026-12-02): no "what was it for" note. The API's
 *  optional `note` is sent empty, and a note already saved on an older review is kept as it is. */
export function RecognitionPicker({
  value,
  onChange,
  disabled = false,
}: {
  value: readonly RecognitionClaim[];
  onChange: (next: RecognitionClaim[]) => void;
  disabled?: boolean;
}) {
  const picked = new Map(value.map((c) => [c.type, c]));
  const toggle = (type: RecognitionType) => {
    if (picked.has(type)) onChange(value.filter((c) => c.type !== type));
    else onChange(RECOGNITION_TYPES.filter((r) => r.type === type || picked.has(r.type)).map((r) => picked.get(r.type) ?? { type: r.type, note: "" }));
  };
  return (
    // Columns follow the card's own width, not the window's: beside the review sidebars a wide window still leaves this
    // card narrow, and four columns there clipped the labels.
    <div className="@container">
      <div className="grid grid-cols-1 gap-2 @md:grid-cols-2 @4xl:grid-cols-4" role="group" aria-label="Recognitions received">
        {RECOGNITION_TYPES.map(({ type, label, hint }) => {
          const on = picked.has(type);
          const Icon = ICON[type];
          return (
            <button
              key={type}
              type="button"
              disabled={disabled}
              aria-pressed={on}
              onClick={() => toggle(type)}
              className={cn(
                "relative flex items-start gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50",
                on ? "border-amber-500/60 bg-amber-500/10" : "border-wt-border bg-wt-surface-1 hover:border-amber-500/40 hover:bg-wt-surface-2"
              )}
            >
              <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", on ? "bg-amber-500 text-white" : "bg-wt-surface-3 text-wt-text-muted")}>
                <Icon className="size-4" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-wt-text">{label}</span>
                <span className="block text-[11px] leading-snug text-wt-text-muted">{hint}</span>
              </span>
              {on ? <Check className="absolute right-2.5 top-2.5 size-4 text-amber-600 dark:text-amber-400" aria-hidden /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
