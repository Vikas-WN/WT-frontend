"use client";

import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";

import { LEVEL_TONE } from "@/components/dashboard/pulse/employee/ratingTone";
import { pulseRatingLabel } from "@/constants/pulseRatings";
import { cn } from "@/lib/utils";
import { formatWeight } from "@/utils/kpiParameters";

/** The building blocks of the "Read through & submit" step, shared by the employee's and the manager's so the two
 *  look and behave the same. Levels are names; nothing here is a score. */

export interface ReadLine {
  id: number;
  title: string;
  rating: number | null;
  reason: string;
}

export interface ReadKpiGroup {
  key: string;
  parameter: string | null;
  weight: number;
  lines: ReadLine[];
  /** The overall comment on this parameter (undefined when there is no parameter to comment on). */
  overall?: string;
}

/** The overall parameter comment above that parameter's KPI lines; amber when it's still missing. */
function OverallLine({ text, onEdit }: { text: string; onEdit: () => void }) {
  const written = text.trim().length > 0;
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-1 border-t border-wt-border bg-[var(--wt-brand-soft)]/40 px-4 py-3 text-sm sm:px-5 @2xl:grid-cols-[minmax(9rem,1fr)_minmax(0,2fr)_3rem] @2xl:items-start">
      <p className="font-semibold text-wt-text">Overall comment</p>
      <p className={cn("line-clamp-3 leading-relaxed [overflow-wrap:anywhere]", written ? "text-wt-text-muted" : "font-medium text-amber-700 dark:text-amber-400")}>
        {written ? text.trim() : "Not written yet"}
      </p>
      <button type="button" onClick={onEdit} className={cn(LINK, "min-h-8 justify-self-start @2xl:justify-self-end")}>
        Edit
      </button>
    </div>
  );
}

/** Whether a rating's reason is shown (and so expected) at this level. */
export type ReasonShown = (rating: number | null, reason: string) => boolean;

// Columns follow the section's width (it is the @container), so the read-through stays readable inside a narrow column.
const ROW = "grid grid-cols-1 gap-x-4 gap-y-1 border-t border-wt-border px-4 py-3 text-sm sm:px-5 @2xl:grid-cols-[minmax(9rem,1fr)_12rem_minmax(0,2fr)_3rem] @2xl:items-start";
const LINK = "rounded px-1 text-sm font-medium text-[var(--wt-brand)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50";

function Level({ rating }: { rating: number | null }) {
  if (rating == null || rating < 1) return <p className="font-medium text-amber-700 dark:text-amber-400">Not rated yet</p>;
  return (
    <p className="flex items-center gap-2 font-medium text-wt-text">
      <span aria-hidden className={cn("size-2 shrink-0 rounded-full", LEVEL_TONE[rating]?.bar)} />
      {pulseRatingLabel(rating)}
    </p>
  );
}

export function Line({ line, reasonShown, onEdit }: { line: ReadLine; reasonShown: ReasonShown; onEdit: () => void }) {
  const rated = line.rating != null && line.rating >= 1;
  const text = reasonShown(line.rating, line.reason) ? line.reason.trim() || "No reason written yet." : rated ? "No comment needed at this level." : "";
  return (
    <div className={ROW}>
      <p className="font-semibold text-wt-text">{line.title}</p>
      <Level rating={line.rating} />
      <p className="line-clamp-2 leading-relaxed text-wt-text-muted">{text}</p>
      <button
        type="button"
        onClick={onEdit}
        aria-label={`Edit ${line.title}`}
        className={cn(LINK, "min-h-8 justify-self-start @2xl:justify-self-end")}
      >
        Edit
      </button>
    </div>
  );
}

export function Section({ title, meta, onEdit, children }: { title: string; meta?: ReactNode; onEdit?: () => void; children: ReactNode }) {
  return (
    <section className="@container overflow-hidden rounded-2xl border border-wt-border bg-wt-surface-1">
      <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
        <h3 className="text-[0.9375rem] font-semibold text-wt-text">
          {title} {meta ? <span className="font-normal text-wt-text-muted">· {meta}</span> : null}
        </h3>
        {onEdit ? (
          <button type="button" onClick={onEdit} className={LINK}>
            Edit
          </button>
        ) : null}
      </div>
      {children}
    </section>
  );
}

/** "2 Above Expectations · 1 Meets Expectations", best first. */
export function levelMix(ratings: Array<number | null>): string {
  const counts = new Map<number, number>();
  for (const r of ratings) if (r != null && r >= 1) counts.set(r, (counts.get(r) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([level, n]) => `${n} ${pulseRatingLabel(level)}`)
    .join(" · ");
}

/** KPIs, one collapsible group per parameter (the first open). */
export function KpiReadSection({
  groups,
  reasonShown,
  onEdit,
}: {
  groups: readonly ReadKpiGroup[];
  reasonShown: ReasonShown;
  onEdit: (kpiId: number) => void;
}) {
  const all = groups.flatMap((g) => g.lines);
  const rated = all.filter((l) => (l.rating ?? 0) >= 1).length;
  return (
    <Section title="KPIs" meta={`${rated} of ${all.length} rated`}>
      {groups.map((group, i) => (
        <details key={group.key} className="group border-t border-wt-border" open={i === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 bg-wt-surface-2/60 px-4 py-2.5 text-sm font-semibold text-wt-text sm:px-5 [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 truncate">
              {group.parameter ?? "KPIs"}{" "}
              <span className="font-normal text-wt-text-muted">
                · {group.lines.length} {group.lines.length === 1 ? "KPI" : "KPIs"}
                {group.parameter ? ` · weight ${formatWeight(group.weight)}` : ""}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-2 text-xs font-normal text-wt-text-muted">
              <span className="hidden sm:inline">{levelMix(group.lines.map((l) => l.rating))}</span>
              <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
            </span>
          </summary>
          {group.overall !== undefined && group.lines[0] ? (
            <OverallLine text={group.overall} onEdit={() => onEdit(group.lines[0].id)} />
          ) : null}
          {group.lines.map((line) => (
            <Line key={line.id} line={line} reasonShown={reasonShown} onEdit={() => onEdit(line.id)} />
          ))}
        </details>
      ))}
    </Section>
  );
}

/** Webknot values, one line per theme. */
export function ValueReadSection({
  lines,
  reasonShown,
  onEdit,
}: {
  lines: readonly ReadLine[];
  reasonShown: ReasonShown;
  onEdit: (themeId: number) => void;
}) {
  const answered = lines.filter((l) => l.rating != null).length;
  return (
    <Section title="Webknot values" meta={`${answered} of ${lines.length} themes answered`}>
      {lines.map((line) => (
        <Line key={line.id} line={line} reasonShown={reasonShown} onEdit={() => onEdit(line.id)} />
      ))}
    </Section>
  );
}
