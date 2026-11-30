"use client";

import { ArrowUpRight } from "lucide-react";

import type { NextBandEntry } from "@/utils/nextBandMatch";
import type { NextBandKpi } from "@/types/nextBandKpis";

type Entry = NextBandEntry<NextBandKpi>;

function Line({ entry, showDesignation }: { entry: Entry; showDesignation: boolean }) {
  return (
    <li className="space-y-0.5">
      <p className="text-sm text-wt-text">
        <span>
          <span className="font-medium">{entry.kpi.kpi_name}</span>
          {showDesignation ? <span className="text-wt-text-muted"> · {entry.designation}</span> : null}
        </span>
      </p>
      {entry.kpi.evaluation_criteria ? <p className="text-xs leading-relaxed text-wt-text-muted">{entry.kpi.evaluation_criteria}</p> : null}
    </li>
  );
}

function Box({ title, entries }: { title: string; entries: Entry[] }) {
  const showDesignation = new Set(entries.map((e) => e.designation)).size > 1;
  return (
    <div className="rounded-xl border border-dashed border-[var(--wt-brand)]/40 bg-wt-surface-2/60 px-4 py-3">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--wt-brand)]">
        <ArrowUpRight className="size-3.5" aria-hidden />
        {title}
      </p>
      <ul className="space-y-2">
        {entries.map((entry) => (
          <Line key={`${entry.designation}:${entry.kpi.kpi_name}`} entry={entry} showDesignation={showDesignation} />
        ))}
      </ul>
    </div>
  );
}

/** Under one of my KPIs: what the same KPI looks like at the next band. Renders nothing when there is no counterpart. */
export function NextBandRowHint({ entries, nextBand }: { entries: Entry[]; nextBand: string }) {
  if (entries.length === 0) return null;
  return <Box title={`What ${nextBand} expects for this`} entries={entries} />;
}

/** After the last KPI: next-band KPIs that none of mine correspond to, i.e. what is new at the step up. */
export function NextBandNewExpectations({ entries, nextBand }: { entries: Entry[]; nextBand: string }) {
  if (entries.length === 0) return null;
  return <Box title={`New at ${nextBand}: not in your KPIs yet`} entries={entries} />;
}
