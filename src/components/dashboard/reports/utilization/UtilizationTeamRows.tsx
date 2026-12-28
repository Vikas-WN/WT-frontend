import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { ChevronDown } from "lucide-react";

import { UTILIZATION_COPY as COPY, UTILIZATION_LEVEL_STYLE as STYLE, type UtilizationMetric } from "@/constants/utilizationHeatmap";
import { cn } from "@/lib/utils";
import type { UtilizationPerson, UtilizationTeam } from "@/types/utilization";
import { levelFor, percentLabel, type Thresholds } from "@/utils/utilizationDisplay";

export interface SelectedCell {
  email: string;
  index: number;
}

interface Props {
  team: UtilizationTeam;
  members: readonly UtilizationPerson[];
  weekLabels: readonly string[];
  folded: boolean;
  onToggle: () => void;
  metric: UtilizationMetric;
  thresholds: Thresholds;
  selected: SelectedCell | null;
  onSelect: (cell: SelectedCell) => void;
}

const CELL = "flex h-8 w-full items-center justify-center rounded-sm text-xs tabular-nums";

/** One department: its planned average per week, then a row per person whose cells open the details. */
export function UtilizationTeamRows({ team, members, weekLabels, folded, onToggle, metric, thresholds, selected, onSelect }: Props) {
  return (
    <>
      <tr>
        <th scope="row" className="sticky left-0 z-10 border-b border-wt-border bg-wt-surface-2 px-2 py-1 text-left">
          <button type="button" onClick={onToggle} aria-expanded={!folded} className="flex w-full items-center gap-1.5 text-left">
            <ChevronDown className={cn("size-4 shrink-0 text-wt-text-muted transition-transform", folded && "-rotate-90")} aria-hidden />
            <span className="min-w-0">
              <span className="block max-w-28 truncate font-semibold text-wt-text sm:max-w-44">{team.department}</span>
              <span className="block text-xs font-normal text-wt-text-muted">{COPY.teamRow(team.head_count)} · {COPY.average}</span>
            </span>
          </button>
        </th>
        {team.weeks.map((week) => (
          <td key={week.week_start} className="border-b border-wt-border bg-wt-surface-2 p-0.5 text-center text-xs font-semibold tabular-nums text-wt-text">{percentLabel(week.average_planned)}</td>
        ))}
      </tr>
      {folded
        ? null
        : members.map((person) => (
            <tr key={person.email}>
              <th scope="row" className="sticky left-0 z-10 border-b border-wt-border bg-wt-surface-1 px-4 py-1 text-left font-normal">
                <WithFace name={person.name} who={personKey({ email: person.email })} size="xs"><span className="block max-w-28 truncate text-wt-text sm:max-w-48">{person.name}</span></WithFace>
              </th>
              {person.weeks.map((cell, index) => {
                const value = metric === "planned" ? cell.planned_percent : cell.actual_percent;
                const style = STYLE[levelFor(value, thresholds)];
                const active = selected?.email === person.email && selected.index === index;
                return (
                  <td key={cell.week_start} className="border-b border-wt-border p-0.5">
                    <button
                      type="button"
                      onClick={() => onSelect({ email: person.email, index })}
                      aria-label={`${person.name}, ${weekLabels[index]}: ${value === null ? style.label : `${percentLabel(value)}, ${style.label}`}`}
                      className={cn(CELL, "cursor-pointer hover:outline hover:outline-1 hover:outline-wt-border-hi focus-visible:outline-2 focus-visible:outline-wt-brand", style.cell, active && "outline outline-2 outline-wt-brand")}
                    >
                      {value === null ? COPY.onLeaveAllWeek : percentLabel(value)}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
    </>
  );
}
