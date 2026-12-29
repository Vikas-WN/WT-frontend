"use client";

import { useState } from "react";

import { AmountList } from "@/components/dashboard/spaces/reports/AmountList";
import { PairChart } from "@/components/dashboard/spaces/reports/PairChart";
import { ReportCard } from "@/components/dashboard/spaces/reports/ReportCard";
import { SprintReportCard } from "@/components/dashboard/spaces/reports/SprintReportCard";
import { SpaceFace } from "@/components/dashboard/spaces/SpaceFace";
import { SpaceName } from "@/components/dashboard/spaces/SpaceName";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { Button } from "@/components/ui/button";
import { REPORT_COPY as COPY, REPORT_MEASURES, SPACE_VIEWS, SPACES_COPY, type ReportMeasure } from "@/constants/spaces";
import type { SpacePage } from "@/hooks/spaces/useSpacePage";
import { useSpaceReport } from "@/hooks/spaces/useSprints";
import type { Space } from "@/types/space";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { reportFigures } from "@/utils/sprints";

const TITLE = SPACE_VIEWS.find((view) => view.value === "reports")?.label ?? "";

/** How the work goes: this sprint, the ones before, and what is open now. */
export function ReportsView({ space, page }: { space: Space; page: SpacePage }) {
  const report = useSpaceReport(space.key);
  // UI state: count tickets, or their points.
  const [measure, setMeasure] = useState<ReportMeasure>("tickets");

  if (report.isPending) return <TableRowsSkeleton rows={6} />;
  if (!report.data) return <EmptyState title={COPY.loadFailed} action={<Button variant="outline" onClick={() => void report.refetch()}>{SPACES_COPY.retry}</Button>} />;
  const { results, weeks, statuses, people, epics } = report.data;
  const { open, lately } = reportFigures(report.data);
  const days = (value: number | null) => (value === null ? COPY.nothing : value < 1 ? COPY.underADay : COPY.days(value));

  return (
    <div className="space-y-4">
      <SummaryStrip label={TITLE} items={[
        { id: "open", label: COPY.open, value: open },
        { id: "lately", label: COPY.finishedLately, value: lately },
        { id: "usual", label: COPY.usual, value: <span title={COPY.usualHint}>{days(report.data.usual_days)}</span> },
        { id: "most", label: COPY.most, value: <span title={COPY.mostHint}>{days(report.data.most_days)}</span> },
      ]} />
      <SegmentedTabs label={COPY.measure} value={measure} onChange={(next) => setMeasure(next as ReportMeasure)} options={REPORT_MEASURES} />
      <SprintReportCard space={space} measure={measure} onBacklog={() => page.setView("backlog")} />
      <div className="grid gap-4 xl:grid-cols-2">
        <ReportCard title={COPY.results} hint={COPY.resultsHint}>
          {results.length > 0
            ? <PairChart title={COPY.results} head={COPY.sprint} first={COPY.committed} second={COPY.done} rows={results.map((one) => ({ id: String(one.sprint_id), label: one.name.length > 9 ? `${one.name.slice(0, 8)}…` : one.name, name: one.name, first: one.committed[measure], second: one.done[measure] }))} />
            : <p className="text-sm text-wt-text-muted">{COPY.noResults}</p>}
        </ReportCard>
        <ReportCard title={COPY.flow} hint={COPY.flowHint}>
          <PairChart title={COPY.flow} head={COPY.week} first={COPY.created} second={COPY.finished} rows={weeks.map((one) => ({ id: one.week, label: one.week.slice(0, 5), name: COPY.weekOf(formatApiDateDisplay(one.week)), first: one.created, second: one.finished }))} />
        </ReportCard>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <ReportCard title={COPY.statuses}>
          <AmountList none={COPY.noOpen} rows={statuses.map((one) => ({ id: String(one.status_id), label: space.statuses.find((status) => status.id === one.status_id)?.name, amount: one[measure] }))} />
        </ReportCard>
        {space.as_client ? null : <ReportCard title={COPY.people}>
          <AmountList none={COPY.noOpen} rows={people.map((one) => ({ id: String(one.person?.user_id ?? 0), amount: one[measure], label: one.person ? <span className="flex items-center gap-2"><SpaceFace person={one.person} size="xs" /><span className="min-w-0 truncate"><SpaceName person={one.person} /></span></span> : COPY.nobody }))} />
        </ReportCard>}
        <ReportCard title={COPY.epics}>
          <AmountList none={COPY.noEpics} rows={epics.map((one) => ({ id: String(one.epic.number), amount: one.done, of: one.total, words: COPY.progress(one.done, one.total), label: <button type="button" onClick={() => page.openTicket(one.epic.number)} className="block max-w-full cursor-pointer truncate rounded text-left outline-none hover:underline focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-wt-brand">{one.epic.title}</button> }))} />
        </ReportCard>
      </div>
    </div>
  );
}
