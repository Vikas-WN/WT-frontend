import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

import { GapVerdict, LevelPill } from "@/components/dashboard/pulse/insights/InsightsParts";
import { SectionHeading } from "@/components/dashboard/pulse/shared/SectionHeading";
import { Button } from "@/components/ui/button";
import type { InsightsCycleReport, InsightsEmployee } from "@/types/kpi";
import { formatMonthLabel } from "@/utils/pulseMonth";
import { monthFinal, plural } from "@/utils/pulse/insightsReading";

/** A six-month result below this needs attention (below "Meets Expectations"). */
const ATTENTION_BELOW = 3;
const LIST_LIMIT = 5;

const short = (name: string) => name.split("|")[0].trim();

/** A person's two figures, each named: the chosen month's final score (the one Approvals shows) and the cycle average
 *  it feeds into. They differ as soon as someone has more than one approved month. */
function MonthAndCycle({ person, month }: { person: InsightsEmployee; month: string }) {
  const final = monthFinal(person.month_finals, month);
  const months = person.month_finals?.length ?? person.months_finalised;
  return (
    <span className="flex shrink-0 flex-col items-end text-right">
      {final != null ? <LevelPill score={final} short exact /> : <span className="text-xs text-wt-text-muted">{formatMonthLabel(month)} not approved</span>}
      <span className="text-xs tabular-nums text-wt-text-muted">Cycle average {person.six_month_result?.toFixed(2) ?? "—"}, {plural(months, "month")}</span>
    </span>
  );
}

function Column({ title, description, empty, children }: { title: string; description: string; empty: string; children: ReactNode[] }) {
  return (
    <section aria-label={title} className="min-w-0">
      <h3 className="text-sm font-semibold text-wt-text">{title}</h3>
      <p className="text-xs text-wt-text-muted">{description}</p>
      {children.length ? <ul className="mt-1.5 divide-y divide-wt-border border-t border-wt-border">{children}</ul> : <p className="mt-1.5 border-t border-wt-border py-2.5 text-sm text-wt-text-muted">{empty}</p>}
    </section>
  );
}

function Row({ name, userId, note, children }: { name: string; userId: number | null; note?: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-center justify-between gap-3 py-2">
      <WithFace name={name} who={personKey({ userId })}>
        <span className="block truncate text-sm font-medium text-wt-text">{short(name)}</span>
        {note ? <span className="block text-xs text-wt-text-muted">{note}</span> : null}
      </WithFace>
      {children}
    </li>
  );
}

/** How the current cycle is going: who does best, who needs attention, and which managers rate out of line. */
export function CycleHighlights({ report, month, onOpenInsights }: { report: InsightsCycleReport; month: string; onOpenInsights: () => void }) {
  const withResult = report.employees.filter((e) => e.six_month_result != null);
  const top = withResult.slice(0, LIST_LIMIT);
  const attention = withResult.filter((e) => (e.six_month_result ?? 5) < ATTENTION_BELOW).slice(-LIST_LIMIT).reverse();
  const calibration = (report.calibration ?? [])
    .filter((c) => c.gap != null)
    .sort((a, b) => Math.abs(b.gap ?? 0) - Math.abs(a.gap ?? 0))
    .slice(0, 4);
  return (
    <section className="space-y-3 border-t border-wt-border pt-5" aria-label="This cycle">
      <SectionHeading
        title={`This cycle, ${report.cycle_label}`}
        description={`${report.employees_with_result} of ${report.employees_total} have a result, ${report.promotion_eligible_count} promotion-ready.`}
        actions={<Button type="button" variant="ghost" onClick={onOpenInsights}>All insights <ArrowRight aria-hidden /></Button>}
      />
      <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-2 2xl:grid-cols-3">
        <Column title="Top performers" description={`${formatMonthLabel(month)} final score, ranked by cycle average.`} empty="No results yet. They appear as this cycle's reviews are approved.">
          {top.map((e) => <Row key={e.user_id} userId={e.user_id} name={e.name} note={e.promotion_eligible ? <span className="text-wt-success">Promotion eligible</span> : null}><MonthAndCycle person={e} month={month} /></Row>)}
        </Column>
        <Column title="Needs attention" description="Cycle average below Meets Expectations." empty="Nobody is below Meets Expectations.">
          {attention.map((e) => <Row key={e.user_id} userId={e.user_id} name={e.name} note={e.department}><MonthAndCycle person={e} month={month} /></Row>)}
        </Column>
        <Column title="Manager calibration" description="How managers rate against their people's own ratings." empty="Nothing to compare yet. This fills in once managers have reviewed this cycle.">
          {calibration.map((c) => <Row key={`${c.manager_id}-${c.name}`} userId={c.manager_id} name={c.name} note={plural(c.reviews, "review")}><GapVerdict gap={c.gap} /></Row>)}
        </Column>
      </div>
    </section>
  );
}
