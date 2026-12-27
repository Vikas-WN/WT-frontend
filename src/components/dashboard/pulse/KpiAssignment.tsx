"use client";

import { useState } from "react";

import { KpiDefinitionsPanel } from "@/components/dashboard/pulse/KpiDefinitionsPanel";
import { PersonKpisPanel } from "@/components/dashboard/pulse/PersonKpisPanel";
import { cn } from "@/lib/utils";

const MODES = [
  { id: "role", label: "By band, department & designation" },
  { id: "person", label: "For one person" },
] as const;

/** Setup → KPI definitions: the standard sets everyone gets by role, and the sets given to one person. */
export function KpiAssignment() {
  const [mode, setMode] = useState<(typeof MODES)[number]["id"]>("role");
  return (
    <div className="space-y-4">
      <div className="inline-flex flex-wrap gap-1 rounded-xl border border-wt-border bg-wt-surface-2 p-1" role="tablist" aria-label="How KPIs are assigned">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            onClick={() => setMode(m.id)}
            className={cn(
              "rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50",
              mode === m.id ? "bg-wt-surface-1 text-wt-text" : "text-wt-text-muted hover:text-wt-text"
            )}
          >
            {m.label}
          </button>
        ))}
      </div>
      {mode === "role" ? <KpiDefinitionsPanel /> : <PersonKpisPanel />}
    </div>
  );
}
