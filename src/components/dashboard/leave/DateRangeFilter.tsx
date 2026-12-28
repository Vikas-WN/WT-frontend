"use client";

import { DateField } from "@/components/dashboard/leave/DateField";
import { TEAM_LEAVE_COPY as COPY } from "@/constants/leavePage";

/** Two dates in a toolbar. The list is narrowed once both are chosen. */
export function DateRangeFilter({ from, to, onChange }: { from: string; to: string; onChange: (from: string, to: string) => void }) {
  return (
    <>
      <DateField inline label={COPY.from} value={from} onChange={(value) => onChange(value, to)} />
      <DateField inline label={COPY.to} value={to} onChange={(value) => onChange(from, value)} />
    </>
  );
}
