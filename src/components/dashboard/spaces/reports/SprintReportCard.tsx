"use client";

import { useState } from "react";

import { BurndownChart } from "@/components/dashboard/spaces/reports/BurndownChart";
import { ReportCard } from "@/components/dashboard/spaces/reports/ReportCard";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { Button } from "@/components/ui/button";
import { REPORT_COPY as COPY, SPACES_COPY, SPRINT_COPY, type ReportMeasure } from "@/constants/spaces";
import { useSprintReport } from "@/hooks/spaces/useSprints";
import type { Space } from "@/types/space";
import { chartNumber } from "@/utils/chartScale";
import { startedSprints } from "@/utils/sprints";

const PARTS = ["committed", "added", "removed", "done", "left"] as const;

/** One sprint day by day: the running one first, any other to choose. */
export function SprintReportCard({ space, measure, onBacklog }: { space: Space; measure: ReportMeasure; onBacklog: () => void }) {
  const sprints = startedSprints(space.sprints);
  // UI state: the sprint that was chosen; without one, the first.
  const [chosen, setChosen] = useState<number | null>(null);
  const sprint = sprints.find((one) => one.id === chosen) ?? sprints[0];
  const report = useSprintReport(space.key, sprint?.id ?? null);

  if (!sprint) {
    return <ReportCard title={COPY.burndown}><EmptyState variant="inline" title={COPY.noSprint} description={COPY.noSprintHint} action={<Button variant="outline" size="sm" onClick={onBacklog}>{COPY.toBacklog}</Button>} /></ReportCard>;
  }
  const pick = sprints.length > 1 ? <div className="w-48"><ToolbarFilterSelect aria-label={SPRINT_COPY.word} value={String(sprint.id)} onChange={(id) => { if (id) setChosen(Number(id)); }} options={sprints.map((one) => ({ value: String(one.id), label: one.name }))} /></div> : <span className="text-sm font-medium text-wt-text">{sprint.name}</span>;
  return (
    <ReportCard title={COPY.burndown} hint={COPY.burndownHint} action={pick}>
      {report.isPending ? <SectionLoading /> : null}
      {report.isError && !report.data ? <EmptyState variant="inline" title={COPY.loadFailed} action={<Button variant="outline" size="sm" onClick={() => void report.refetch()}>{SPACES_COPY.retry}</Button>} /> : null}
      {report.data ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_10rem]">
          <BurndownChart days={report.data.days} measure={measure} />
          <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm lg:block lg:space-y-2">
            {PARTS.map((part) => <div key={part} className="flex items-baseline justify-between gap-2"><dt className="text-wt-text-muted">{COPY[part]}</dt><dd className="font-semibold tabular-nums text-wt-text">{chartNumber(report.data[part][measure])}</dd></div>)}
          </dl>
        </div>
      ) : null}
    </ReportCard>
  );
}
