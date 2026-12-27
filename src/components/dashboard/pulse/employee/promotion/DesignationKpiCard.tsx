"use client";

import { useState } from "react";
import { ChevronDown, Target } from "lucide-react";

import { NEXT_BAND_KPIS_COPY as COPY } from "@/constants/nextBandKpis";
import { cn } from "@/lib/utils";
import { groupKpisByParameter } from "@/utils/kpiParameters";
import type { NextBandDesignationKpis, NextBandKpi } from "@/types/nextBandKpis";

/** One parameter's KPIs, folded away until opened. */
function ParameterFold({ title, kpis }: { title: string; kpis: NextBandKpi[] }) {
  // UI-only: whether this parameter is open. Parameters start folded so the list reads as a short outline.
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-wt-border/70 first:border-t-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 bg-wt-surface-2/50 px-4 py-2.5 text-left text-sm font-semibold text-wt-text transition-colors hover:bg-wt-surface-2 sm:px-5"
      >
        <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-wt-text-muted transition-transform", !open && "-rotate-90")} />
        <span className="min-w-0 flex-1 leading-snug [overflow-wrap:anywhere]">{title}</span>
        <span className="shrink-0 text-xs font-normal text-wt-text-muted">{COPY.kpiCount(kpis.length)}</span>
      </button>
      <div className={cn("grid transition-[grid-template-rows] duration-200", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <ul inert={!open} className="min-h-0 divide-y divide-wt-border/70 overflow-hidden">
          {kpis.map((kpi) => (
            <li key={kpi.kpi_name} className="flex items-start gap-3 px-4 py-3 sm:px-5">
              <Target aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--wt-brand)]" />
              <span className="min-w-0 text-sm text-wt-text">
                <span className="block font-medium">{kpi.kpi_name}</span>
                {kpi.evaluation_criteria ? <span className="mt-0.5 block text-xs leading-relaxed text-wt-text-muted">{kpi.evaluation_criteria}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** One designation's KPIs in the next band, grouped into collapsible parameters. */
export function DesignationKpiCard({ group }: { group: NextBandDesignationKpis }) {
  const parameters = groupKpisByParameter(group.kpis);
  return (
    <section className="overflow-hidden rounded-2xl border border-wt-border bg-wt-surface-1">
      <header className="flex items-center justify-between gap-3 border-b border-wt-border/80 px-4 py-3 sm:px-5">
        <h4 className="min-w-0 text-sm font-semibold leading-snug text-wt-text [overflow-wrap:anywhere]">{group.designation}</h4>
        <span className="shrink-0 rounded-full bg-wt-surface-3 px-2.5 py-1 text-xs font-medium text-wt-text-muted">
          {COPY.kpiCount(group.kpis.length)}
        </span>
      </header>
      {parameters.map((parameter) => (
        <ParameterFold key={parameter.parameter ?? "_none"} title={parameter.parameter ?? COPY.otherParameter} kpis={parameter.items} />
      ))}
    </section>
  );
}
