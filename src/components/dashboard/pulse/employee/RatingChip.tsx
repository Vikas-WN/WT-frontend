import { LEVEL_TONE } from "@/components/dashboard/pulse/employee/ratingTone";
import { pulseRatingLabel, pulseRatingShort } from "@/constants/pulseRatings";
import { cn } from "@/lib/utils";

/** A rating shown by name ("Meets", "Poor"…), coloured by level — never the stored 1-5 digit. */
export function RatingChip({ value }: { value: number | null | undefined }) {
  if (value == null) {
    return (
      <span className="inline-flex min-w-[4.5rem] justify-center rounded-lg px-2 py-0.5 text-xs text-wt-text-muted">
        –
      </span>
    );
  }
  const tone = LEVEL_TONE[value];
  return (
    <span
      title={pulseRatingLabel(value)}
      className={cn(
        "inline-flex min-w-[4.5rem] items-center justify-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium",
        tone?.selected
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", tone?.bar)} />
      {pulseRatingShort(value)}
    </span>
  );
}
