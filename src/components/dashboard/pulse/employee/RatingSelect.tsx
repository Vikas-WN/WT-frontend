"use client";

import { LEVEL_TONE } from "@/components/dashboard/pulse/employee/ratingTone";
import { PULSE_RATING_LEVELS, pulseRatingLabel } from "@/constants/pulseRatings";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const ITEMS = PULSE_RATING_LEVELS.map((level) => ({ value: String(level.value), label: level.label }));

/** The five rating levels as a dropdown: one compact row per KPI / Webknot value instead of five buttons. */
export function RatingSelect({
  value,
  onChange,
  disabled = false,
  label,
}: {
  value: number | null;
  onChange: (rating: number) => void;
  disabled?: boolean;
  /** Accessible name of the control, e.g. the KPI being rated. */
  label?: string;
}) {
  return (
    <Select
      value={value == null ? null : String(value)}
      onValueChange={(next) => {
        const parsed = Number(next);
        if (Number.isFinite(parsed)) onChange(parsed);
      }}
      items={ITEMS}
      disabled={disabled}
    >
      <SelectTrigger aria-label={label ? `Rating for ${label}` : "Rating"} className="w-full">
        <SelectValue placeholder="Choose a level">
          {(selected: string | null) =>
            selected == null ? (
              "Choose a level"
            ) : (
              <span className="flex items-center gap-2">
                <span aria-hidden className={cn("size-2 rounded-full", LEVEL_TONE[Number(selected)]?.bar)} />
                {pulseRatingLabel(Number(selected))}
              </span>
            )
          }
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {PULSE_RATING_LEVELS.map((level) => (
          <SelectItem key={level.value} value={String(level.value)}>
            <span className="flex items-center gap-2">
              <span aria-hidden className={cn("size-2 rounded-full", LEVEL_TONE[level.value].bar)} />
              {level.label}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
