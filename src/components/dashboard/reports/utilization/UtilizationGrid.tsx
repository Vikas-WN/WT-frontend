"use client";

import { useMemo, useState } from "react";

import { UtilizationTeamRows, type SelectedCell } from "@/components/dashboard/reports/utilization/UtilizationTeamRows";
import { UTILIZATION_COPY as COPY, type UtilizationMetric } from "@/constants/utilizationHeatmap";
import { cn } from "@/lib/utils";
import type { UtilizationPerson, UtilizationTeam } from "@/types/utilization";
import { parseApiDate } from "@/utils/apiDate";
import { mondayOf, shortDay, type Thresholds } from "@/utils/utilizationDisplay";

interface Props {
  weeks: readonly string[];
  people: readonly UtilizationPerson[];
  teams: readonly UtilizationTeam[];
  metric: UtilizationMetric;
  thresholds: Thresholds;
  selected: SelectedCell | null;
  onSelect: (cell: SelectedCell) => void;
}

/** Weeks across, people down, grouped by department with an average row each; the names stay put while the weeks scroll. */
export function UtilizationGrid({ weeks, people, teams, metric, thresholds, selected, onSelect }: Props) {
  // UI state: which departments are folded away.
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const thisWeek = useMemo(() => mondayOf(new Date()).getTime(), []);
  const byDepartment = useMemo(() => {
    const map = new Map<string, UtilizationPerson[]>();
    for (const person of people) map.set(person.department, [...(map.get(person.department) ?? []), person]);
    return map;
  }, [people]);
  const labels = weeks.map((week) => {
    const date = parseApiDate(week);
    return { week, text: date ? shortDay(date) : week, isNow: date?.getTime() === thisWeek };
  });

  const toggle = (name: string) =>
    setCollapsed((current) => {
      const next = new Set(current);
      if (!next.delete(name)) next.add(name);
      return next;
    });

  return (
    <div className="overflow-x-auto">
      <table aria-label={COPY.grid} className="w-full border-separate border-spacing-0 text-sm">
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 z-20 min-w-36 border-b border-wt-border bg-wt-surface-2 px-4 py-2 text-left text-xs font-medium text-wt-text-muted sm:min-w-52">{COPY.person}</th>
            {labels.map(({ week, text, isNow }) => (
              <th key={week} scope="col" aria-current={isNow ? "date" : undefined} className={cn("min-w-16 border-b border-wt-border bg-wt-surface-2 px-1 py-2 text-center text-xs font-medium", isNow ? "text-wt-brand shadow-[inset_0_-2px_0_var(--wt-brand)]" : "text-wt-text-muted")}>{text}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {teams.map((team) => (
            <UtilizationTeamRows
              key={team.department}
              team={team}
              members={byDepartment.get(team.department) ?? []}
              weekLabels={labels.map(({ text }) => text)}
              folded={collapsed.has(team.department)}
              onToggle={() => toggle(team.department)}
              metric={metric}
              thresholds={thresholds}
              selected={selected}
              onSelect={onSelect}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
