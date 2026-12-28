"use client";

import { useState } from "react";

import { KpiDefinitionsPanel } from "@/components/dashboard/pulse/KpiDefinitionsPanel";
import { PersonKpisPanel } from "@/components/dashboard/pulse/PersonKpisPanel";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";

const MODES = [
  { value: "role", label: "By role" },
  { value: "person", label: "For one person" },
] as const;

/** Setup, KPI definitions: the standard sets everyone gets by role, and the sets given to one person. */
export function KpiAssignment() {
  // UI-only: which way of assigning is open.
  const [mode, setMode] = useState<string>("role");
  return (
    <div className="space-y-4">
      <SegmentedTabs label="How KPIs are assigned" options={MODES} value={mode} onChange={setMode} />
      {mode === "role" ? <KpiDefinitionsPanel /> : <PersonKpisPanel />}
    </div>
  );
}
