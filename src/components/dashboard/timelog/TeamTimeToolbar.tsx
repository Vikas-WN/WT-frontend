"use client";

import { Download, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { TEAM_CALENDAR_COPY as COPY } from "@/constants/teamTimeCalendar";
import { cn } from "@/lib/utils";
import type { TeamCalendarView } from "@/utils/timelog/teamCalendar";

const VIEWS: ReadonlyArray<{ value: TeamCalendarView; label: string }> = [
  { value: "week", label: COPY.weekView },
  { value: "month", label: COPY.monthView },
];

/** Week/month switch, period navigation, search, export and refresh for the team-time calendar. */
export function TeamTimeToolbar(props: {
  view: TeamCalendarView;
  onViewChange: (view: TeamCalendarView) => void;
  periodLabel: string;
  onShift: (by: number) => void;
  canGoForward: boolean;
  query: string;
  onQueryChange: (query: string) => void;
  onExport: () => void;
  onRefresh: () => void;
  refreshing: boolean;
}) {
  const { view } = props;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label={COPY.viewLabel} className="inline-flex rounded-lg border border-wt-border bg-wt-surface-2 p-0.5">
          {VIEWS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={view === option.value}
              onClick={() => props.onViewChange(option.value)}
              className={cn(
                "rounded-md px-3 py-1 text-sm font-medium text-wt-text-muted",
                view === option.value && "bg-wt-surface-1 text-wt-text shadow-sm"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <Button variant="outline" size="sm" type="button" onClick={() => props.onShift(-1)}>
          {view === "week" ? COPY.previousWeek : COPY.previousMonth}
        </Button>
        <span className="min-w-[10rem] text-center text-sm font-semibold tabular-nums">{props.periodLabel}</span>
        <Button variant="outline" size="sm" type="button" disabled={!props.canGoForward} onClick={() => props.onShift(1)}>
          {view === "week" ? COPY.nextWeek : COPY.nextMonth}
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <label className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-wt-text-muted" aria-hidden />
          <input
            type="search"
            value={props.query}
            onChange={(e) => props.onQueryChange(e.target.value)}
            placeholder={COPY.searchPlaceholder}
            aria-label={COPY.searchPlaceholder}
            className="h-9 w-56 rounded-lg border border-wt-border bg-wt-surface-1 pr-3 pl-8 text-sm"
          />
        </label>
        <Button variant="outline" size="sm" type="button" onClick={props.onExport}>
          <Download className="size-4" aria-hidden />
          {COPY.exportReport}
        </Button>
        <RefreshIconButton onClick={props.onRefresh} loading={props.refreshing} />
      </div>
    </div>
  );
}
