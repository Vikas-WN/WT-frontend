"use client";

import { useState } from "react";

import { LifecycleNav } from "@/components/dashboard/employee/LifecycleNav";
import { OffboardedList } from "@/components/dashboard/offboarding/OffboardedList";
import { OffboardPanel } from "@/components/dashboard/offboarding/OffboardPanel";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button } from "@/components/ui/button";
import { OFFBOARDING_COPY as COPY } from "@/constants/offboarding";
import { useOffboardingForm } from "@/hooks/offboarding/useOffboardingForm";
import { useOffboardingPanelQueries } from "@/hooks/offboarding/useOffboardingPanelQueries";

const percent = (value: number | null) => (value == null || !Number.isFinite(value) ? "—" : `${value}%`);

/** Offboarding for HR: the people leaving, the year's attrition, and a panel to offboard someone. */
export function OffboardingView() {
  const queries = useOffboardingPanelQueries();
  // Whether the panel to offboard someone is open. The draft is kept when it closes.
  const [open, setOpen] = useState(false);
  const offboard = useOffboardingForm({
    candidates: queries.offboardCandidates,
    onDone: async () => {
      setOpen(false);
      queries.resetListFilters();
      await queries.refreshOffboardingData();
    },
  });

  return (
    <div className="min-w-0 space-y-4">
      <PageHero title={COPY.title} description={COPY.description} action={<Button onClick={() => setOpen(true)}>{COPY.open}</Button>} />
      <LifecycleNav current="offboard" />
      <OffboardedList queries={queries} />
      <section aria-labelledby="attrition-heading" className="space-y-3 pt-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="attrition-heading" className="text-lg font-semibold text-wt-text">{COPY.attrition}</h2>
            <p className="text-sm text-wt-text-muted">{COPY.attritionHint}</p>
          </div>
          <ToolbarFilterSelect value={queries.fyStartYear} onChange={queries.setFyStartYear} options={queries.financialYearOptions} aria-label={COPY.year} className="w-44" />
        </div>
        <SummaryStrip
          label={COPY.attrition}
          loading={queries.loadingAttrition}
          items={[
            { id: "overall", label: COPY.overall, value: percent(queries.attritionPercent) },
            { id: "exits", label: COPY.exits, value: queries.attritionExitCount ?? "—" },
            { id: "voluntary", label: COPY.voluntary, value: percent(queries.voluntaryPercent), hint: COPY.share },
            { id: "involuntary", label: COPY.involuntary, value: percent(queries.involuntaryPercent), hint: COPY.share },
          ]}
        />
      </section>
      <OffboardPanel open={open} onClose={() => setOpen(false)} loading={queries.loadingCandidates} offboard={offboard} />
    </div>
  );
}
