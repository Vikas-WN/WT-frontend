import { LEVEL_TONE } from "@/components/dashboard/pulse/employee/ratingTone";
import { pulseRatingLabel } from "@/constants/pulseRatings";
import { cn } from "@/lib/utils";

/** A rating by its name, with its colour as a dot. Never the stored digit. */
export function LevelName({ rating, missing = "Not rated", className }: { rating: number | null | undefined; missing?: string; className?: string }) {
  const rated = rating != null && rating >= 1;
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm font-medium", rated ? "text-wt-text" : "text-wt-text-muted", className)}>
      <span aria-hidden className={cn("size-2 shrink-0 rounded-full", rated ? LEVEL_TONE[rating]?.bar : "bg-wt-border-md")} />
      {rated ? pulseRatingLabel(rating) : missing}
    </span>
  );
}
