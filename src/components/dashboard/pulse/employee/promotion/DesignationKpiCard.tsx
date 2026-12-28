"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { NEXT_BAND_KPIS_COPY as COPY } from "@/constants/nextBandKpis";
import { cn } from "@/lib/utils";
import { groupKpisByParameter } from "@/utils/kpiParameters";
import type { NextBandDesignationKpis, NextBandKpi } from "@/types/nextBandKpis";

/** One parameter's KPIs, folded away until opened. */
function ParameterFold({ title, kpis }: { title: string; kpis: NextBandKpi[] }) {
  // UI-only: whether this parameter is open. Parameters start folded so the list reads as a short outline.
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-wt-border">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full cursor-pointer items-center gap-2 py-2 text-left text-sm font-medium text-wt-text transition-colors hover:text-wt-brand"
      >
        <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-wt-text-muted transition-transform", !open && "-rotate-90")} />
        <span className="min-w-0 flex-1 leading-snug [overflow-wrap:anywhere]">{title}</span>
        <span className="shrink-0 text-xs font-normal text-wt-text-muted">{COPY.kpiCount(kpis.length)}</span>
      </button>
      <div className={cn("grid transition-[grid-template-rows] duration-200", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <ul inert={!open} className="min-h-0 divide-y divide-wt-border overflow-hidden">
          {kpis.map((kpi) => (
            <li key={kpi.kpi_name} className="py-2 pl-6">
              <span className="min-w-0 text-sm text-wt-text">
                <span className="block font-medium">{kpi.kpi_name}</span>
                {kpi.evaluation_criteria ? <span className="mt-0.5 block text-xs text-wt-text-muted">{kpi.evaluation_criteria}</span> : null}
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
    <section>
      <header className="flex items-baseline justify-between gap-3 border-b border-wt-border pb-1.5">
        <h4 className="min-w-0 text-sm font-semibold leading-snug text-wt-text [overflow-wrap:anywhere]">{group.designation}</h4>
        <span className="shrink-0 text-xs text-wt-text-muted">
          {COPY.kpiCount(group.kpis.length)}
        </span>
      </header>
      {parameters.map((parameter) => (
        <ParameterFold key={parameter.parameter ?? "_none"} title={parameter.parameter ?? COPY.otherParameter} kpis={parameter.items} />
      ))}
    </section>
  );
}
