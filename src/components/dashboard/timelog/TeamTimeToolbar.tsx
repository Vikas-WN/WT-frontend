"use client";

import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { Button } from "@/components/ui/button";
import { TEAM_CALENDAR_COPY as COPY } from "@/constants/teamTimeCalendar";
import type { TeamCalendarView } from "@/utils/timelog/teamCalendar";

const VIEWS = [
  { value: "week", label: COPY.weekView },
  { value: "month", label: COPY.monthView },
] as const;

/** The period on the left, then who to look for, then what can be done with the list. */
export function TeamTimeToolbar(props: {
  view: TeamCalendarView;
  onViewChange: (view: TeamCalendarView) => void;
  periodLabel: string;
  onShift: (by: number) => void;
  onToday: () => void;
  canGoForward: boolean;
  query: string;
  onQueryChange: (query: string) => void;
  count?: string;
  onExport: () => void;
  onRefresh: () => void;
  refreshing: boolean;
}) {
  const { view } = props;
  return (
    <>
      <div className="wt-list-heading">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" type="button" onClick={() => props.onShift(-1)} aria-label={view === "week" ? COPY.previousWeek : COPY.previousMonth}>
            <ChevronLeft className="size-4" aria-hidden />
          </Button>
          <h2 aria-live="polite" className="min-w-[8.5rem] text-center text-base font-semibold text-wt-text tabular-nums">{props.periodLabel}</h2>
          <Button variant="ghost" size="icon-sm" type="button" disabled={!props.canGoForward} onClick={() => props.onShift(1)} aria-label={view === "week" ? COPY.nextWeek : COPY.nextMonth}>
            <ChevronRight className="size-4" aria-hidden />
          </Button>
          {props.canGoForward ? <Button variant="outline" size="sm" type="button" className="ml-1" onClick={props.onToday}>{COPY.today[view]}</Button> : null}
        </div>
        <SegmentedTabs label={COPY.viewLabel} value={view} onChange={(next) => props.onViewChange(next as TeamCalendarView)} options={VIEWS} />
      </div>
      <ListToolbar
        search={<SearchInput id="team-time-search" value={props.query} onChange={props.onQueryChange} placeholder={COPY.searchPlaceholder} aria-label={COPY.searchPlaceholder} />}
        count={props.count}
        actions={
          <>
            <Button variant="outline" type="button" onClick={props.onExport}><Download className="size-4" aria-hidden />{COPY.exportReport}</Button>
            <RefreshIconButton onClick={props.onRefresh} loading={props.refreshing} />
          </>
        }
      />
    </>
  );
}
