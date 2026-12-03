import { LEVEL_TONE } from "@/components/dashboard/pulse/employee/ratingTone";
import { pulseRatingLabel, pulseRatingShort } from "@/constants/pulseRatings";
import { cn } from "@/lib/utils";

/** A rating shown by name ("Meets", "Poor"…), coloured by level — never the stored 1-5 digit. */
export function RatingChip({ value }: { value: number | null | undefined }) {
  if (value == null) {
    return (
      <span className="inline-flex min-w-[4.5rem] justify-center rounded-lg border border-dashed border-wt-border px-2 py-1 text-xs text-wt-text-faint">
        –
      </span>
    );
  }
  const tone = LEVEL_TONE[value];
  return (
    <span
      title={pulseRatingLabel(value)}
      className={cn(
        "inline-flex min-w-[4.5rem] items-center justify-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-semibold",
        tone?.selected
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", tone?.bar)} />
      {pulseRatingShort(value)}
    </span>
  );
}
