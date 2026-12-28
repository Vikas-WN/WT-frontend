"use client";

import { useState } from "react";

import { PersonPicker } from "@/components/dashboard/pulse/kpis/PersonPicker";
import { PersonSet } from "@/components/dashboard/pulse/kpis/PersonSet";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";

/** KPIs for one named person (HR/Admin): choose someone on the left, their set opens on the right. */
export function PersonKpisPanel() {
  // UI-only: whose set is open.
  const [userId, setUserId] = useState<number | null>(null);
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <PersonPicker userId={userId} onPick={setUserId} />
      <div className="min-w-0">
        {userId == null ? <EmptyState title="Pick a person" description="Search for anyone to give them KPIs of their own." /> : <PersonSet key={userId} userId={userId} />}
      </div>
    </div>
  );
}
