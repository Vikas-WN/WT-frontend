"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

import { LEVEL_TONE } from "@/components/dashboard/pulse/employee/ratingTone";
import { PULSE_RATING_LEVELS, pulseRatingLabel, pulseRatingShort } from "@/constants/pulseRatings";
import { DepartmentFold } from "@/components/dashboard/pulse/insights/DepartmentBreakdown";
import { DEPARTMENT_COPY } from "@/constants/insightsDepartmentCopy";
import { cn } from "@/lib/utils";
import type { InsightsCalibration, InsightsCycleReport } from "@/types/kpi";
import {
  DISAGREEMENT_LEVELS,
  change,
  cycleNumbers,
  gapSentence,
  gapVerdict,
  isMonthReport,
  levelOf,
  peopleInDepartment,
  peopleToAct,
  plural,
  share,
  type PersonResult,
  type GapTone,
} from "@/utils/pulse/insightsReading";

export const INSIGHTS_CARD = "rounded-2xl border border-wt-border bg-wt-surface-1 p-5 sm:p-6";

const pos = (score: number) => `${((Math.min(5, Math.max(1, score)) - 1) / 4) * 100}%`;

/** A rating level as a coloured pill with its name ("Meets Expectations"), and the exact average beside it if given. */
export function LevelPill({
  score,
  short = false,
  exact = false,
  size = "sm",
  className,
}: {
  score: number | null | undefined;
  short?: boolean;
  exact?: boolean;
  size?: "xs" | "sm" | "md";
  className?: string;
}) {
  const level = levelOf(score);
  if (level == null || score == null) return <span className="text-wt-text-faint">—</span>;
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-1.5", className)}>
      <span
        className={cn(
          "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-semibold",
          size === "md" ? "px-2.5 py-1 text-sm" : size === "xs" ? "px-1.5 py-0 text-[10px]" : "px-2 py-0.5 text-xs",
          LEVEL_TONE[level].selected
        )}
      >
        <span className={cn("size-1.5 rounded-full", LEVEL_TONE[level].bar)} aria-hidden />
        {short ? pulseRatingShort(level) : pulseRatingLabel(level)}
      </span>
      {exact ? <span className="text-xs tabular-nums text-wt-text-faint">{score.toFixed(2)}</span> : null}
    </span>
  );
}

const SERIES = [
  { key: "employee_average", label: "Self rating", dot: "bg-teal-500 ring-teal-500/30" },
  { key: "manager_average", label: "Manager rating", dot: "bg-amber-500 ring-amber-500/30" },
  { key: "final_average", label: "Final score", dot: "bg-[var(--wt-brand)] ring-[var(--wt-brand)]/30" },
] as const;

/** Self rating, manager rating and final score on one shared 1–5 scale, so the distance between them is visible. */
export function ScaleComparison({ report }: { report: InsightsCycleReport }) {
  const gap = report.employee_average != null && report.manager_average != null ? report.manager_average - report.employee_average : null;
  const sentence = gapSentence(gap);
  return (
    <div className={INSIGHTS_CARD}>
      <h3 className="text-base font-semibold text-wt-text">Self, manager and final</h3>
      <p className="mt-0.5 text-xs text-wt-text-muted">Everyone&apos;s averages for {report.cycle_label}, on the rating scale.</p>
      <div className="mt-5 space-y-3">
        {SERIES.map((s) => {
          const value = report[s.key];
          return (
            <div key={s.key} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-3">
              <span className="text-xs font-medium text-wt-text-muted">{s.label}</span>
              <div className="relative h-6">
                <div className="absolute inset-x-0 top-1/2 flex h-1.5 -translate-y-1/2 gap-0.5 overflow-hidden rounded-full">
                  {PULSE_RATING_LEVELS.map((l) => (
                    <span key={l.value} className={cn("flex-1 opacity-25", LEVEL_TONE[l.value].bar)} />
                  ))}
                </div>
                {value != null ? (
                  <span
                    className={cn("absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 transition-[left] duration-700", s.dot)}
                    style={{ left: pos(value) }}
                    title={`${s.label}: ${pulseRatingLabel(levelOf(value))} (${value.toFixed(2)})`}
                  />
                ) : null}
              </div>
            </div>
          );
        })}
        <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3">
          <span />
          <div className="flex justify-between text-[10px] font-medium uppercase tracking-wide text-wt-text-faint">
            {PULSE_RATING_LEVELS.map((l) => (
              <span key={l.value}>{l.short}</span>
            ))}
          </div>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-wt-border pt-4">
        {SERIES.map((s) => (
          <div key={s.key} className="min-w-0">
            <dt className="flex items-center gap-1.5 text-[11px] text-wt-text-faint">
              <span className={cn("size-2 rounded-full", s.dot.split(" ")[0])} aria-hidden />
              {s.label}
            </dt>
            <dd className="mt-1">
              <LevelPill score={report[s.key]} short exact />
            </dd>
          </div>
        ))}
      </dl>
      {sentence ? <p className="mt-4 rounded-xl bg-wt-surface-2/70 px-3.5 py-2.5 text-xs text-wt-text-muted">{sentence}</p> : null}
    </div>
  );
}

const TONE: Record<GapTone, string> = {
  "in-line": "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  kinder: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  stricter: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  unjudged: "border-wt-border bg-wt-surface-2 text-wt-text-faint",
};
const BAR: Record<GapTone, string> = {
  "in-line": "bg-emerald-500",
  kinder: "bg-amber-500",
  stricter: "bg-sky-500",
  unjudged: "bg-wt-text-faint/40",
};
const GAP_SCALE = 1.5; // a gap this large fills half the bar

/** Each reviewing manager against their people's self ratings: who rates kinder, who stricter, who is in line. The
 *  biggest gaps come first. */
export function Calibration({ report }: { report: InsightsCycleReport }) {
  const rows = (report.calibration ?? []).filter((c): c is InsightsCalibration & { gap: number } => c.gap != null);
  if (rows.length === 0) return null;
  const sorted = [...rows].sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap));
  const flagged = sorted.filter((c) => Math.abs(c.gap) >= 0.5).length;
  return (
    <div className={INSIGHTS_CARD}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-base font-semibold text-wt-text">Manager calibration</h3>
        {flagged ? <span className="text-xs font-medium text-amber-700 dark:text-amber-400">{plural(flagged, "manager")} to look at</span> : null}
      </div>
      <p className="mt-0.5 text-xs text-wt-text-muted">How each manager rates compared with their people&apos;s own ratings, {report.cycle_label}.</p>
      <div className="mt-4 flex justify-between text-[10px] font-medium uppercase tracking-wide text-wt-text-faint">
        <span>← Stricter</span>
        <span>Kinder →</span>
      </div>
      <ul className="mt-1.5 space-y-3.5">
        {sorted.map((c) => {
          const verdict = gapVerdict(c.gap);
          const width = `${(Math.min(GAP_SCALE, Math.abs(c.gap)) / GAP_SCALE) * 50}%`;
          return (
            <li key={`${c.manager_id}-${c.name}`}>
              <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0">
                  <span className="block truncate text-wt-text">{c.name.split("|")[0].trim()}</span>
                  <span className="block text-xs text-wt-text-faint">{plural(c.reviews, "review")}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="text-xs tabular-nums text-wt-text-faint">
                    {c.gap > 0 ? "+" : c.gap < 0 ? "−" : ""}
                    {Math.abs(c.gap).toFixed(2)}
                  </span>
                  <span className={cn("rounded-full border px-2 py-0.5 text-[11px] font-semibold", TONE[verdict.tone])}>{verdict.label}</span>
                </span>
              </div>
              <div className="relative h-1.5 rounded-full bg-wt-surface-3">
                <span aria-hidden className="absolute left-1/2 top-1/2 h-3 w-px -translate-y-1/2 bg-wt-border-md" />
                <span
                  aria-hidden
                  className={cn("absolute top-0 h-1.5 rounded-full", BAR[verdict.tone])}
                  style={c.gap >= 0 ? { left: "50%", width } : { right: "50%", width }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Each department's average result as a level; open one for its bands and the people in them. */
export function Departments({ report, previous }: { report: InsightsCycleReport; previous?: InsightsCycleReport | null }) {
  if (report.departments.length === 0) return null;
  const before = new Map((previous?.departments ?? []).map((d) => [d.department, d.average]));
  const bandOrder = (report.bands ?? []).map((b) => b.band);
  return (
    <div className={INSIGHTS_CARD}>
      <h3 className="text-base font-semibold text-wt-text">{DEPARTMENT_COPY.title}</h3>
      <p className="mt-0.5 text-xs text-wt-text-muted">{isMonthReport(report) ? DEPARTMENT_COPY.hintMonth(report.cycle_label) : DEPARTMENT_COPY.hintCycle}</p>
      <ul className="mt-4 space-y-2">
        {report.departments.map((d) => {
          const level = levelOf(d.average);
          return (
            <li key={d.department}>
              <DepartmentFold
                department={d.department}
                people={peopleInDepartment(report.employees, d.department)}
                bandOrder={bandOrder}
                header={
                  <>
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-wt-text">
                        {d.department} <span className="text-xs text-wt-text-faint">· {plural(d.employees, "person", "people")}</span>
                      </span>
                      <span className="mt-1.5 block h-1.5 rounded-full bg-wt-surface-3">
                        {d.average != null && level ? (
                          <span className={cn("block h-1.5 rounded-full", LEVEL_TONE[level].bar)} style={{ width: pos(d.average) }} />
                        ) : null}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <ChangeNote value={change(d.average, before.get(d.department), 2, isMonthReport(report) ? "month" : "cycle")} goodWhen="up" compact />
                      <LevelPill score={d.average} short exact />
                    </span>
                  </>
                }
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const TREND_ICON = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus } as const;

/** "+2 since last cycle", green when it moved the good way, rose when the bad way. */
function ChangeNote({
  value,
  goodWhen,
  compact = false,
  since = "cycle",
}: {
  value: ReturnType<typeof change>;
  goodWhen: "up" | "down";
  compact?: boolean;
  since?: "cycle" | "month";
}) {
  if (!value) return compact ? null : <span className="text-xs text-wt-text-faint">No earlier {since} to compare</span>;
  const Icon = TREND_ICON[value.trend];
  const tone =
    value.trend === "flat"
      ? "text-wt-text-faint"
      : value.trend === goodWhen
        ? "text-emerald-700 dark:text-emerald-400"
        : "text-rose-700 dark:text-rose-400";
  return (
    <span className={cn("inline-flex items-center gap-0.5 text-xs font-medium", tone)} title={value.text}>
      <Icon className="size-3.5" aria-hidden />
      {compact ? value.text.split(" ")[0] : value.text}
    </span>
  );
}

function GlanceTile({ label, children, foot }: { label: string; children: ReactNode; foot: ReactNode }) {
  return (
    <div className="flex flex-col rounded-2xl border border-wt-border bg-wt-surface-1 p-4">
      <p className="text-xs font-medium text-wt-text-muted">{label}</p>
      <div className="mt-2 flex min-h-9 items-center">{children}</div>
      <div className="mt-1.5">{foot}</div>
    </div>
  );
}

/** The four answers leadership opens this page for, each against the previous cycle: what is typical, who could be
 *  promoted, who is struggling, and whether managers rate fairly. */
export function CycleAtAGlance({ report, previous }: { report: InsightsCycleReport; previous?: InsightsCycleReport | null }) {
  const now = cycleNumbers(report);
  const before = previous ? cycleNumbers(previous) : null;
  const verdict = gapVerdict(now.gap);
  const month = isMonthReport(report);
  const since = month ? "month" : "cycle";
  return (
    <section aria-label={`${report.cycle_label} at a glance`} className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <GlanceTile label="Typical result" foot={<ChangeNote value={change(now.median, before?.median, 2, since)} goodWhen="up" since={since} />}>
        <LevelPill score={now.median} exact size="md" />
      </GlanceTile>
      {month ? (
        <GlanceTile label="Approved results" foot={<ChangeNote value={change(now.withResult, before?.withResult, 0, since)} goodWhen="up" since={since} />}>
          <p className="text-2xl font-bold tabular-nums text-wt-text">
            {now.withResult}
            <span className="ml-1.5 text-sm font-medium text-wt-text-faint">of {report.employees_total} submitted</span>
          </p>
        </GlanceTile>
      ) : (
        <GlanceTile label="Promotion-ready" foot={<ChangeNote value={change(now.promotionReady, before?.promotionReady, 0, since)} goodWhen="up" since={since} />}>
          <p className="text-2xl font-bold tabular-nums text-wt-text">
            {now.promotionReady}
            <span className="ml-1.5 text-sm font-medium text-wt-text-faint">
              of {now.withResult} · {share(now.promotionReady, now.withResult)}
            </span>
          </p>
        </GlanceTile>
      )}
      <GlanceTile label="Needs attention" foot={<ChangeNote value={change(now.needsAttention, before?.needsAttention, 0, since)} goodWhen="down" since={since} />}>
        <p className="text-2xl font-bold tabular-nums text-wt-text">
          {now.needsAttention}
          <span className="ml-1.5 text-sm font-medium text-wt-text-faint">below Meets</span>
        </p>
      </GlanceTile>
      <GlanceTile
        label="How managers rate"
        foot={<span className="text-xs text-wt-text-faint">{now.gap == null ? "No manager ratings yet" : "Against people's own ratings"}</span>}
      >
        <p className="text-base font-semibold text-wt-text">
          {now.gap == null ? "—" : verdict.label === "In line" ? "In line with self ratings" : `${verdict.label} than self ratings`}
        </p>
      </GlanceTile>
    </section>
  );
}

type ActTab = "promotion" | "attention" | "disagreements";
const SHOW = 8;

function PersonRow({ person, detail }: { person: PersonResult; detail?: ReactNode }) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-wt-text">{person.name.split("|")[0].trim()}</span>
        <span className="block truncate text-xs text-wt-text-muted">{detail ?? person.department ?? "—"}</span>
      </span>
      <LevelPill score={person.six_month_result} short exact />
    </li>
  );
}

/** The people behind the numbers, ready for HR to act on: who to discuss for promotion, who needs support, and where
 *  the employee and manager see the work a level or more apart (worth a conversation, or a calibration check). */
export function PeopleToAct({ report }: { report: InsightsCycleReport }) {
  const lists = peopleToAct(report.employees);
  const tabs: { id: ActTab; label: string; people: PersonResult[]; empty: string; hint: string }[] = [
    { id: "promotion", label: "Promotion-ready", people: lists.promotionReady, empty: "Nobody has reached the promotion score yet.", hint: `Result of ${report.promotion_min_score.toFixed(1)} or more: start the promotion conversation.` },
    { id: "attention", label: "Needs attention", people: lists.needsAttention, empty: "Nobody is below Meets Expectations.", hint: "Below Meets Expectations: agree a support plan with their manager." },
    { id: "disagreements", label: "Big disagreements", people: lists.disagreements, empty: "Employees and managers broadly agree.", hint: `Self and manager ${DISAGREEMENT_LEVELS} level or more apart: worth a conversation.` },
  ];
  // Promotion is decided on six-month results, so a single month has no promotion list.
  const shownTabs = isMonthReport(report) ? tabs.filter((t) => t.id !== "promotion") : tabs;
  const [active, setActive] = useState<ActTab>(lists.needsAttention.length ? "attention" : "promotion");
  const tab = shownTabs.find((t) => t.id === active) ?? shownTabs[0];
  return (
    <div>
      <div className="flex flex-wrap gap-1 rounded-xl border border-wt-border bg-wt-surface-2 p-1" role="tablist" aria-label="People to act on">
        {shownTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={t.id === tab.id}
            onClick={() => setActive(t.id)}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors",
              t.id === tab.id ? "bg-wt-surface-1 text-wt-text shadow-[0_1px_2px_rgba(0,0,0,0.06)]" : "text-wt-text-muted hover:text-wt-text"
            )}
          >
            {t.label}
            <span className={cn("rounded-full px-1.5 tabular-nums", t.id === tab.id ? "bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]" : "text-wt-text-faint")}>{t.people.length}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-wt-text-muted">{tab.hint}</p>
      {tab.people.length === 0 ? (
        <p className="mt-3 rounded-xl border border-dashed border-wt-border px-4 py-6 text-center text-sm text-wt-text-muted">{tab.empty}</p>
      ) : (
        <ul className="mt-1 divide-y divide-wt-border">
          {tab.people.slice(0, SHOW).map((p) => (
            <PersonRow
              key={p.user_id}
              person={p}
              detail={
                tab.id === "disagreements" ? (
                  <>
                    Self {pulseRatingShort(levelOf(p.employee_average))} · Manager {pulseRatingShort(levelOf(p.manager_average))}
                    {p.department ? ` · ${p.department}` : ""}
                  </>
                ) : undefined
              }
            />
          ))}
        </ul>
      )}
      {tab.people.length > SHOW ? <p className="mt-2 text-xs text-wt-text-faint">+{tab.people.length - SHOW} more in the results table below</p> : null}
    </div>
  );
}
