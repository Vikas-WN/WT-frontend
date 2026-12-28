"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button } from "@/components/ui/button";
import { UTILIZATION_COPY as COPY, UTILIZATION_WEEK_OPTIONS, type UtilizationMetric } from "@/constants/utilizationHeatmap";

/** Stands for "no department filter" (an empty value would show the placeholder instead of a label). */
const ALL_DEPARTMENTS = "__all__";

const METRICS: ReadonlyArray<{ value: UtilizationMetric; label: string }> = [
  { value: "planned", label: COPY.planned },
  { value: "actual", label: COPY.actual },
];

interface Props {
  metric: UtilizationMetric;
  onMetric: (m: UtilizationMetric) => void;
  departments: readonly string[];
  department: string;
  onDepartment: (d: string) => void;
  search: string;
  onSearch: (s: string) => void;
  weeks: number;
  onWeeks: (n: number) => void;
  onShift: (delta: number) => void;
  onReset: () => void;
  shifted: boolean;
}

/** Everything that changes what the grid shows: search, department, range, planned or actual, and moving through time. */
export function UtilizationFilters(p: Props) {
  return (
    <ListToolbar
      search={<SearchInput id="utilization-search" value={p.search} onChange={p.onSearch} placeholder={COPY.searchPlaceholder} aria-label={COPY.searchPlaceholder} />}
      activeFilters={p.department ? 1 : 0}
      filters={
        <>
          <ToolbarFilterSelect
            id="utilization-department"
            className="w-full sm:w-48"
            aria-label={COPY.department}
            value={p.department || ALL_DEPARTMENTS}
            onChange={(value) => p.onDepartment(value === ALL_DEPARTMENTS ? "" : value)}
            options={[{ value: ALL_DEPARTMENTS, label: COPY.allDepartments }, ...p.departments.map((d) => ({ value: d, label: d }))]}
          />
          <ToolbarFilterSelect
            id="utilization-weeks"
            className="w-36 min-w-0"
            aria-label={COPY.range}

            value={String(p.weeks)}
            onChange={(value) => Number(value) > 0 && p.onWeeks(Number(value))}
            options={UTILIZATION_WEEK_OPTIONS.map((n) => ({ value: String(n), label: COPY.weeksLabel(n) }))}
          />
        </>
      }
      actions={
        <>
          <SegmentedTabs label={COPY.measure} value={p.metric} onChange={(value) => p.onMetric(value as UtilizationMetric)} options={METRICS} />
          {p.shifted ? <Button type="button" variant="ghost" size="sm" onClick={p.onReset}>{COPY.thisWeek}</Button> : null}
          <Button type="button" variant="outline" size="icon-sm" onClick={() => p.onShift(-p.weeks)} aria-label={COPY.earlier}><ChevronLeft className="size-4" aria-hidden /></Button>
          <Button type="button" variant="outline" size="icon-sm" onClick={() => p.onShift(p.weeks)} aria-label={COPY.later}><ChevronRight className="size-4" aria-hidden /></Button>
        </>
      }
    />
  );
}
