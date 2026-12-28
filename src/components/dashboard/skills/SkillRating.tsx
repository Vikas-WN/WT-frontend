import { RATING_MAX, SKILLS_COPY as COPY } from "@/constants/skillsMatrix";
import { cn } from "@/lib/utils";

const STEPS = Array.from({ length: RATING_MAX }, (_, i) => i + 1);

/** A rating as a number, with filled and hollow dots beside it, so it never depends on colour. */
export function SkillRating({ rating }: { rating: number | null }) {
  if (!rating) {
    return (
      <span className="text-wt-text-muted">
        <span aria-hidden>—</span>
        <span className="sr-only">{COPY.notListed}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2">
      <span className="font-medium tabular-nums text-wt-text" aria-hidden>{rating}</span>
      <span className="sr-only">{COPY.rating(rating)}</span>
      <span aria-hidden className="inline-flex gap-0.5">
        {STEPS.map((step) => <span key={step} className={cn("size-1.5 rounded-full border border-wt-brand", step <= rating && "bg-wt-brand")} />)}
      </span>
    </span>
  );
}
