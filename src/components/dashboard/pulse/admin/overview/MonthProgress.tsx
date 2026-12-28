import { SectionHeading } from "@/components/dashboard/pulse/shared/SectionHeading";
import { FOLLOW_UP_STAGES } from "@/constants/pulseFollowUp";
import { cn } from "@/lib/utils";
import type { PulseFollowUp } from "@/types/kpi";
import { formatMonthLabel } from "@/utils/pulseMonth";
import { plural, share } from "@/utils/pulse/insightsReading";

/** How far the month's reviews have got, stage by stage. */
export function MonthProgress({ data }: { data: PulseFollowUp }) {
  const total = Math.max(1, data.expected);
  return (
    <section aria-label="Month progress" className="space-y-3">
      <SectionHeading
        title={`${formatMonthLabel(data.month)} progress`}
        description={`${plural(data.expected, "person", "people")} expected. ${data.submitted} submitted (${share(data.submitted, data.expected)}), ${data.approved} approved (${share(data.approved, data.expected)}).`}
      />
      <div className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-wt-surface-3" aria-hidden>
        {FOLLOW_UP_STAGES.map((s) => (data.counts[s.key] ? <div key={s.key} className={cn("h-full", s.bar)} style={{ width: `${(data.counts[s.key] / total) * 100}%` }} /> : null))}
      </div>
      <dl className="flex flex-wrap gap-x-6 gap-y-1.5 text-sm">
        {FOLLOW_UP_STAGES.map((s) => (
          <div key={s.key} className="flex items-center gap-2">
            <span aria-hidden className={cn("size-2 shrink-0 rounded-full", s.bar)} />
            <dt className="text-wt-text-muted">{s.label}</dt>
            <dd className="font-semibold tabular-nums text-wt-text">{data.counts[s.key] ?? 0}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
