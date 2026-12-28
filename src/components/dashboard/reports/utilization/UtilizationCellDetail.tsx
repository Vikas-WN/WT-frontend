import { DetailList } from "@/components/dashboard/ui/DetailList";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { UTILIZATION_COPY as COPY, UTILIZATION_LEVEL_STYLE as STYLE } from "@/constants/utilizationHeatmap";
import type { UtilizationPerson } from "@/types/utilization";
import { parseApiDate } from "@/utils/apiDate";
import { levelFor, percentLabel, shortDay, type Thresholds } from "@/utils/utilizationDisplay";

/** What is behind a cell: planned vs logged for that person and week, and any approved leave. */
export function UtilizationCellDetail({ person, index, thresholds, onClose }: { person: UtilizationPerson | undefined; index: number; thresholds: Thresholds; onClose: () => void }) {
  const cell = person?.weeks[index];
  const date = cell ? parseApiDate(cell.week_start) : null;
  return (
    <SidePanel open={Boolean(cell)} onClose={onClose} title={person?.name ?? ""} description={cell ? `${person?.department} · ${COPY.focusWeek(date ? shortDay(date) : cell.week_start)}` : undefined}>
      {cell ? (
        <DetailList
          items={[
            { label: COPY.detailPlanned, value: `${percentLabel(cell.planned_percent)} (${STYLE[levelFor(cell.planned_percent, thresholds)].label})` },
            { label: COPY.detailActual, value: `${COPY.detailHours(cell.logged_hours)} (${percentLabel(cell.actual_percent)})` },
            { label: COPY.detailLeave, value: COPY.detailDays(cell.leave_days) },
          ]}
        />
      ) : null}
    </SidePanel>
  );
}
