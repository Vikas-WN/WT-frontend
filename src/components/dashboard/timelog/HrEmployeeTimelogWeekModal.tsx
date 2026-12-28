"use client";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { HR_TIME_SUMMARY_COPY as COPY } from "@/constants/projectTimelogs";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SelectField } from "@/components/dashboard/ui/forms";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { WeeklyTimelogGrid } from "@/components/dashboard/timelog/WeeklyTimelogGrid";
import { hrmsService } from "@/services/hrms.service";
import { projectOptionsFromPayload, normalizeTimelogOptionsPayload, type TimelogOptionsPayload } from "@/utils/timelog/categories";
import { gridRowsFromWeekSnapshot, type TimelogWeekSnapshot } from "@/utils/timelog/gridState";
import { weekColumnLabel } from "@/utils/timelog/monthWeeks";
import { timelogViewerRoles } from "@/utils/timelog/viewerRoles";
import { useAuth } from "@/context/AuthContext";
import {
  formatApiDate,
  normalizeWeekStart,
  parseTimelogDate,
  weekDaysMonSun,
  weekRangeLabel,
} from "@/utils/timelog/weekDates";

type HrEmployeeTimelogWeekModalProps = {
  open: boolean;
  employeeEmail: string;
  employeeLabel: string;
  weekStart: string;
  weekStarts: string[];
  onWeekStartChange: (weekStart: string) => void;
  onClose: () => void;
};

function unwrapPayload<T>(response: unknown): T {
  return ((response as { data?: T }).data ?? response) as T;
}

export function HrEmployeeTimelogWeekModal({
  open,
  employeeEmail,
  employeeLabel,
  weekStart,
  weekStarts,
  onWeekStartChange,
  onClose,
}: HrEmployeeTimelogWeekModalProps) {
  const { user } = useAuth();
  const viewerRoles = useMemo(
    () => timelogViewerRoles(user?.roles ?? []),
    [user?.roles]
  );
  const [options, setOptions] = useState<TimelogOptionsPayload | null>(null);
  const [snapshot, setSnapshot] = useState<TimelogWeekSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const weekDate = useMemo(() => {
    const parsed = parseTimelogDate(weekStart);
    return parsed ? normalizeWeekStart(parsed) : normalizeWeekStart(new Date());
  }, [weekStart]);

  const dayDates = useMemo(() => weekDaysMonSun(weekDate), [weekDate]);
  const dayKeys = useMemo(() => dayDates.map(formatApiDate), [dayDates]);
  const projectOptions = useMemo(() => projectOptionsFromPayload(options), [options]);
  const gridRows = useMemo(
    () => (snapshot?.rows?.length ? gridRowsFromWeekSnapshot(snapshot, dayKeys) : []),
    [snapshot, dayKeys]
  );

  const weekOptions = useMemo(
    () =>
      weekStarts.map((start, index) => {
        const parsed = parseTimelogDate(start);
        const label = parsed
          ? `${weekColumnLabel(index)} (${weekRangeLabel(normalizeWeekStart(parsed))})`
          : weekColumnLabel(index);
        return { value: start, label };
      }),
    [weekStarts]
  );

  const loadWeek = useCallback(async () => {
    if (!open || !employeeEmail.trim() || !weekStart) return;
    setLoading(true);
    setError(null);
    try {
      const [optionsRes, weekRes] = await Promise.all([
        hrmsService.getTimelogOptions(),
        hrmsService.getTimelogWeek({
          weekStart,
          employeeEmail: employeeEmail.trim().toLowerCase(),
          viewerRoles,
        }),
      ]);
      setOptions(normalizeTimelogOptionsPayload(optionsRes));
      setSnapshot(unwrapPayload<TimelogWeekSnapshot>(weekRes));
    } catch (err) {
      setSnapshot(null);
      setError(err instanceof Error ? err.message : "Unable to load time log details");
    } finally {
      setLoading(false);
    }
  }, [open, employeeEmail, weekStart, viewerRoles]);

  useEffect(() => {
    if (!open) return;
    void loadWeek();
  }, [open, loadWeek]);

  return (
    <SidePanel open={open} onClose={onClose} width="xl" title={employeeLabel} description={COPY.detailHint}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <SelectField label={COPY.week} className="min-w-[min(100%,320px)]" value={weekStart} onChange={onWeekStartChange} options={weekOptions} />
          <RefreshIconButton onClick={() => void loadWeek()} loading={loading} />
        </div>
        {loading ? (
          <div role="status" aria-label={COPY.detailLoading}><TableRowsSkeleton rows={4} columns={6} /></div>
        ) : error ? (
          <EmptyState title={COPY.detailFailed} action={<Button variant="outline" onClick={() => void loadWeek()}>{COPY.retry}</Button>} />
        ) : !gridRows.length ? (
          <EmptyState title={COPY.detailEmpty} />
        ) : (
          <WeeklyTimelogGrid rows={gridRows} dayDates={dayDates} dayKeys={dayKeys} projectOptions={projectOptions} readOnly onRowsChange={() => {}} />
        )}
      </div>
    </SidePanel>
  );
}
