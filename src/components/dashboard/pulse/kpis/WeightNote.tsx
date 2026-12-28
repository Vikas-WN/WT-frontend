import { cn } from "@/lib/utils";

/** How close a set is to the 100% its active KPIs should add up to. */
export function weightTone(total: number): string {
  if (total > 100) return "text-wt-danger";
  return total === 100 ? "text-wt-success" : "text-wt-warning";
}

export function WeightNote({ total }: { total: number }) {
  const note = total > 100 ? "over 100%" : total === 100 ? "adds up" : "should be 100%";
  return <span className={cn("text-sm font-medium tabular-nums", weightTone(total))}>{total}% of active weight, {note}</span>;
}
