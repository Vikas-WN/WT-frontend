import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** Where you are in the form: done steps are ticked, and the line fills as you go. */
export function AllocateSteps({ steps, current }: { steps: readonly string[]; current: number }) {
  return (
    <ol className="mb-5 flex items-center gap-2 text-sm font-medium sm:gap-3">
      {steps.map((label, index) => (
        <li key={label} aria-current={index === current ? "step" : undefined} className={cn("flex items-center gap-2 sm:gap-3", index > 0 && "flex-1")}>
          {index > 0 ? (
            <span aria-hidden className="h-0.5 flex-1 overflow-hidden rounded-full bg-wt-surface-3">
              <span className="block h-full origin-left bg-[var(--wt-brand)] transition-transform duration-500" style={{ transform: `scaleX(${index <= current ? 1 : 0})` }} />
            </span>
          ) : null}
          <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors duration-300", index < current ? "bg-wt-brand-soft text-wt-brand" : index === current ? "bg-[var(--wt-brand)] text-[var(--wt-brand-text)]" : "bg-wt-surface-3 text-wt-text-muted")}>
            {index < current ? <Check className="size-3.5" strokeWidth={3} /> : index + 1}
          </span>
          <span className={index === current ? "text-wt-text" : "text-wt-text-muted"}>{label}</span>
        </li>
      ))}
    </ol>
  );
}
