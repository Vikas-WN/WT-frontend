"use client";

import { useState } from "react";

import { BellCurveChart } from "@/components/dashboard/pulse/insights/BellCurveChart";
import { INSIGHTS_CARD, LevelPill } from "@/components/dashboard/pulse/insights/InsightsParts";
import { LEVEL_TONE } from "@/components/dashboard/pulse/employee/ratingTone";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PULSE_RATING_LEVELS, pulseRatingLabel, pulseRatingShort } from "@/constants/pulseRatings";
import { cn } from "@/lib/utils";
import type { InsightsCycleReport, InsightsStats } from "@/types/kpi";
import { NO_BAND, bandBreakdown, groupBreakdown, isMonthReport, levelOf, mixSentence, plural, share, type BandBreakdown } from "@/utils/pulse/insightsReading";

const ALL = "";
const EVERYONE = "Everyone";

function Stack({ row }: { row: BandBreakdown }) {
  return (
    <div
      className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-wt-surface-3"
      role="img"
      aria-label={`${row.band}: ${row.levels.map((l) => `${pulseRatingLabel(l.level)} ${l.count}`).join(", ")}`}
    >
      {row.levels.map((l) =>
        l.count ? <span key={l.level} className={cn("h-full", LEVEL_TONE[l.level].bar)} style={{ width: `${l.share * 100}%` }} /> : null
      )}
    </div>
  );
}

/** Every band side by side: how many people sit at each level, and the share at Meets Expectations or higher. */
function AllBands({ rows, onPick }: { rows: BandBreakdown[]; onPick: (band: string) => void }) {
  return (
    <div className="overflow-x-auto">
      <table className="wt-stack-table w-full text-sm lg:min-w-[46rem]">
        <thead>
          <tr className="border-b border-wt-border text-xs font-semibold text-wt-text-muted">
            <th className="py-2 pr-3 text-left">Band</th>
            <th className="w-1/4 px-3 py-2 text-left">Spread</th>
            {PULSE_RATING_LEVELS.map((l) => (
              <th key={l.value} className="px-2 py-2 text-right" title={l.label}>
                {l.short}
              </th>
            ))}
            <th className="py-2 pl-3 text-right">Meets or higher</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-wt-border">
          {rows.map((row) => (
            <tr key={row.band} className="transition-colors hover:bg-wt-surface-2/50">
              <th data-wide scope="row" className="py-2.5 pr-3 text-left font-normal">
                <button
                  type="button"
                  onClick={() => onPick(row.band)}
                  className="rounded font-semibold text-[var(--wt-brand)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50"
                >
                  {row.band}
                </button>
                <span className="block text-xs text-wt-text-faint">
                  {row.withResult} of {plural(row.people, "person", "people")} with a result
                </span>
              </th>
              <td data-wide className="px-3 py-2.5">
                <Stack row={row} />
              </td>
              {row.levels.map((l) => (
                <td key={l.level} data-label={pulseRatingShort(l.level)} className="px-2 py-2.5 text-right tabular-nums">
                  <span className={l.count ? "font-semibold text-wt-text" : "text-wt-text-faint"}>{l.count}</span>
                  <span className="block text-xs text-wt-text-faint">{share(l.count, row.withResult)}</span>
                </td>
              ))}
              <td data-label="Meets or higher" className="py-2.5 pl-3 text-right text-base font-bold tabular-nums text-wt-text">
                {row.withResult ? share(row.meetsOrHigher, row.withResult) : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One group (everyone, or one band): the headline, its bell curve, each level's headcount and share, and the spread. */
function Group({
  row,
  stats,
  previous,
  previousLabel,
  ready,
}: {
  row: BandBreakdown;
  stats: InsightsStats | undefined;
  /** The same group a month or cycle earlier, to compare shares with. */
  previous: BandBreakdown | null;
  previousLabel: string;
  /** Promotion-ready people per level (six-month results only). */
  ready: ReadonlyMap<number, number>;
}) {
  const who = row.band === EVERYONE ? "everyone" : row.band;
  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-wt-text-muted">
          <span className="text-3xl font-bold tabular-nums text-wt-text">{share(row.meetsOrHigher, row.withResult)}</span> {row.band === EVERYONE ? "of everyone is" : `of ${who} are`} at Meets Expectations or higher
          <span className="text-wt-text-faint">
            {" "}
            ({row.meetsOrHigher} of {row.withResult} with a result; {row.withResult - row.meetsOrHigher} below)
          </span>
        </p>
        <p className="mt-1 text-sm font-medium text-wt-text">{mixSentence(row)}</p>
      </div>
      <div className="grid grid-cols-1 items-center gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <BellCurveChart levels={row.levels} label={who} className="min-w-0" />
        <ul className="divide-y divide-wt-border">
          {[...row.levels].reverse().map((l) => {
            const before = previous && previous.withResult ? previous.levels.find((p) => p.level === l.level) : undefined;
            return (
              <li key={l.level} className="flex items-center gap-3 py-3 text-sm">
                <span className={cn("size-2.5 shrink-0 rounded-full", LEVEL_TONE[l.level].bar)} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate", l.count ? "text-wt-text" : "text-wt-text-faint")}>{pulseRatingLabel(l.level)}</span>
                  {before ? (
                    <span className="block truncate text-xs text-wt-text-faint">
                      {previousLabel}: {share(before.count, previous?.withResult ?? 0)}
                    </span>
                  ) : null}
                  {ready.get(l.level) ? <span className="block text-xs font-medium text-emerald-700 dark:text-emerald-400">{ready.get(l.level)} promotion-ready</span> : null}
                </span>
                <span className={cn("shrink-0 text-right text-xs tabular-nums", l.count ? "text-wt-text-muted" : "text-wt-text-faint")}>{plural(l.count, "person", "people")}</span>
                <span className={cn("w-14 shrink-0 text-right text-base font-semibold tabular-nums", l.count ? "text-wt-text" : "text-wt-text-faint")}>
                  {share(l.count, row.withResult)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      {stats && stats.count > 0 ? (
        <dl className="grid grid-cols-2 gap-3 border-t border-wt-border pt-4 sm:grid-cols-4">
          {(
            [
              ["Bottom 10%", stats.p10],
              ["Lower quartile", stats.p25],
              ["Upper quartile", stats.p75],
              ["Top 10%", stats.p90],
            ] as const
          ).map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-wt-text-muted">{label}</dt>
              <dd className="mt-1">
                {levelOf(value) ? <LevelPill score={value} short exact /> : <span className="text-wt-text-faint">—</span>}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}

/** The bell curve, band by band. "All bands" shows everyone together with the bands compared underneath; picking a band
 *  shows its curve, headcounts and shares. Follows the page's period and filters. */
export function BandPerformance({
  report,
  previous,
  filtered,
}: {
  report: InsightsCycleReport;
  previous?: InsightsCycleReport | null;
  /** The filters in effect, in words. */
  filtered?: string | null;
}) {
  const [chosen, setChosen] = useState(ALL);
  const order = (report.bands ?? []).map((b) => b.band);
  const rows = bandBreakdown(report.employees, order);
  // A band that a filter or another period no longer has falls back to everyone.
  const selected = rows.find((r) => r.band === chosen);
  const row = selected ?? groupBreakdown(EVERYONE, report.employees);
  const month = isMonthReport(report);
  const earlierPeople = selected ? (previous?.employees ?? []).filter((e) => (e.band || NO_BAND) === selected.band) : (previous?.employees ?? []);
  const ready = new Map<number, number>();
  if (!month) {
    for (const e of report.employees) {
      const level = levelOf(e.six_month_result);
      if (level && e.promotion_eligible && (!selected || (e.band || NO_BAND) === selected.band)) ready.set(level, (ready.get(level) ?? 0) + 1);
    }
  }
  return (
    <section className={INSIGHTS_CARD} aria-label="Performance by band">
      <h3 className="text-base font-semibold text-wt-text">Bell curve by band</h3>
      <p className="mt-0.5 text-xs text-wt-text-muted">
        How many people sit at each rating level, {month ? `${report.cycle_label} final scores` : "six-month results"}.
        {filtered ? <span className="font-medium text-wt-text"> {filtered}</span> : null}
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Band">
        {[{ band: ALL, label: "All bands", count: report.employees.length }, ...rows.map((r) => ({ band: r.band, label: r.band, count: r.people }))].map((chip) => {
          const active = (selected?.band ?? ALL) === chip.band;
          return (
            <button
              key={chip.band || "all"}
              type="button"
              aria-pressed={active}
              onClick={() => setChosen(chip.band)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50",
                active
                  ? "border-[var(--wt-brand)] bg-[var(--wt-brand)] text-[var(--wt-brand-text)]"
                  : "border-wt-border bg-wt-surface-1 text-wt-text-muted hover:border-[var(--wt-brand)]/40"
              )}
            >
              {chip.label}
              <span className="ml-1.5 tabular-nums opacity-80">{chip.count}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-5">
        {row.withResult === 0 ? (
          <EmptyState
            variant="inline"
            title={filtered ? "No final scores for this filter." : `No final scores${selected ? ` in ${selected.band}` : ""} yet.`}
            description={filtered ? "Try another project or manager, or clear the filters." : "This fills in as reviews are approved."}
          />
        ) : (
          <Group
            row={row}
            stats={selected ? report.bands?.find((b) => b.band === selected.band)?.stats : report.stats}
            previous={previous ? groupBreakdown(row.band, earlierPeople) : null}
            previousLabel={previous?.cycle_label ?? ""}
            ready={ready}
          />
        )}
      </div>
      {!selected && rows.length > 0 ? (
        <div className="mt-6 border-t border-wt-border pt-4">
          <h4 className="mb-2 text-sm font-semibold text-wt-text">Bands compared</h4>
          <AllBands rows={rows} onPick={setChosen} />
        </div>
      ) : null}
    </section>
  );
}
