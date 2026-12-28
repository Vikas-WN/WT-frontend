"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { STEP_LABELS } from "@/components/dashboard/referral/referral-form/referral-form.constants";

function StepCircle({ state, step }: { state: "completed" | "active" | "upcoming"; step: number }) {
  if (state === "completed") {
    return (
      <div className="relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full bg-wt-brand text-wt-brand-text ring-[3px] ring-wt-brand">
        <Check className="size-3.5" />
      </div>
    );
  }
  if (state === "active") {
    return (
      <div className="relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full bg-wt-brand text-wt-brand-text ring-[3px] ring-wt-brand">
        <span className="text-xs font-bold">{step}</span>
      </div>
    );
  }
  return (
    <div className="relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-wt-border-md bg-wt-surface-1">
      <span className="text-xs font-semibold text-wt-text-faint dark:text-wt-text-muted">{step}</span>
    </div>
  );
}

export function Timeline({ step }: { step: 1 | 2 | 3 }) {
  return (
    <div className="flex items-start py-2">
      {STEP_LABELS.map((label, idx) => {
        const n = (idx + 1) as 1 | 2 | 3;
        const state = n < step ? "completed" : n === step ? "active" : "upcoming";
        const isLast = n === STEP_LABELS.length;

        return (
          <div key={n} className="flex flex-col items-center flex-1">
            <div className="flex items-center w-full">
              <div
                className={cn(
                  "flex-1 h-px",
                  idx === 0 ? "bg-transparent" : (n <= step ? "bg-wt-brand" : "bg-wt-surface-3")
                )}
              />
              <StepCircle state={state} step={n} />
              <div
                className={cn(
                  "flex-1 h-px",
                  isLast ? "bg-transparent" : (n < step ? "bg-wt-brand" : "bg-wt-surface-3")
                )}
              />
            </div>
            <span
              className={cn(
                "text-2xs sm:text-xs font-medium whitespace-nowrap leading-tight mt-1.5 transition-colors",
                state === "active" && "text-wt-brand font-semibold",
                state === "completed" && "text-wt-brand",
                state === "upcoming" && "text-wt-text-faint dark:text-wt-text-muted"
              )}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
