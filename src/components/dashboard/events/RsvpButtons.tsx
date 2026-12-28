"use client";

import { Check } from "lucide-react";

import { EVENT_COPY, RSVP_OPTIONS } from "@/constants/events";
import { cn } from "@/lib/utils";
import type { AppEvent, RsvpChoice } from "@/types/event";

/** Going, Maybe or Can't go in one control. Locked when replies are closed or every spot is taken. */
export function RsvpButtons({ event, busy, onChange, className }: { event: AppEvent; busy?: boolean; onChange: (id: number, next: RsvpChoice) => void; className?: string }) {
  const full = event.spots_left === 0 && event.my_response !== "GOING";
  return (
    <div role="radiogroup" aria-label={`${EVENT_COPY.yourAnswer}: ${event.title}`} className={cn("inline-flex divide-x divide-wt-border overflow-hidden rounded-md border border-wt-border", className)}>
      {RSVP_OPTIONS.map((option) => {
        const on = event.my_response === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={!event.rsvp_open || full || busy}
            onClick={() => onChange(event.id, option.value)}
            className={cn(
              "inline-flex min-h-7 flex-1 items-center justify-center gap-1 whitespace-nowrap px-2.5 text-xs font-medium transition-colors focus-visible:-outline-offset-2 disabled:cursor-not-allowed pointer-coarse:min-h-10",
              on ? "bg-wt-brand-soft text-wt-brand" : "text-wt-text-muted enabled:hover:bg-wt-surface-2 enabled:hover:text-wt-text disabled:opacity-60",
            )}
          >
            {on ? <Check className="size-3" aria-hidden /> : null}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
