import { pulseRatingLabel } from "@/constants/pulseRatings";
import { cn } from "@/lib/utils";
import type { Comparison } from "@/utils/pulse/managerCompare";

/** In the confirm: a bar of same / higher / lower against the employee, and the items that differ. */
export function ComparisonSummary({ comparison, employeeName }: { comparison: Comparison; employeeName: string }) {
  const total = comparison.same + comparison.higher + comparison.lower;
  if (total === 0) return null;
  const parts = [
    { key: "same", n: comparison.same, label: "the same", bar: "bg-wt-border-md" },
    { key: "higher", n: comparison.higher, label: "higher", bar: "bg-wt-success-solid" },
    { key: "lower", n: comparison.lower, label: "lower", bar: "bg-wt-warning-solid" },
  ];
  return (
    <div className="mt-4 border-t border-wt-border pt-3 text-sm">
      <p className="font-semibold text-wt-text">How your ratings compare with {employeeName}&rsquo;s</p>
      <div className="mt-2.5 flex h-2 overflow-hidden rounded-full" role="img" aria-label={parts.map((p) => `${p.n} ${p.label}`).join(", ")}>
        {parts.filter((p) => p.n > 0).map((p) => (
          <span key={p.key} className={p.bar} style={{ flex: p.n }} />
        ))}
      </div>
      <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-wt-text-muted">
        {parts.map((p) => (
          <span key={p.key} className="inline-flex items-center gap-1.5">
            <span aria-hidden className={cn("size-2 rounded-full", p.bar)} />
            <b className="font-semibold text-wt-text">{p.n}</b> {p.label}
          </span>
        ))}
      </div>
      {comparison.differences.length > 0 ? (
        <ul className="mt-3 space-y-1.5 border-t border-wt-border pt-3 text-sm">
          {comparison.differences.map((d) => (
            <li key={d.title} className="flex flex-wrap justify-between gap-x-3">
              <span className="font-medium text-wt-text">{d.title}</span>
              <span className="text-wt-text-muted">
                {pulseRatingLabel(d.self)}{" "}
                <b className={cn("font-semibold", d.kind === "higher" ? "text-wt-success" : "text-wt-warning")}>&rarr; {pulseRatingLabel(d.mine)}</b>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
