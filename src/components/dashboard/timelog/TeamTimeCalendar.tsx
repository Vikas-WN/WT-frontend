"use client";

import { useMemo, useState } from "react";
import { TimelogReportDialog } from "@/components/dashboard/timelog/TimelogReportDialog";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { TEAM_CALENDAR_COPY as COPY } from "@/constants/teamTimeCalendar";
import { useTeamTimeCalendar } from "@/hooks/timelog/useTeamTimeCalendar";
import { useClientPagination } from "@/hooks/useClientPagination";
import { cn } from "@/lib/utils";
import { mandatoryHolidays, monthTotal, switchViewStart, viewStart, type TeamCalendarView } from "@/utils/timelog/teamCalendar";
import { TeamTimeDetails, type TimeSelection } from "./TeamTimeDetails";
import { TeamTimeGrid, TeamTimeRecords, type TeamTimePerson, type TeamTimeRange } from "./TeamTimeGrid";
import { TeamTimeLegend } from "./TeamTimeLegend";
import { TeamTimeToolbar } from "./TeamTimeToolbar";

const shortDate = (day: string) => new Date(day + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Everyone's week or month: approved hours, hours waiting for review, and the days with nothing on them. */
export function TeamTimeCalendar() {
  // UI state only: which range is on screen. Server data stays in TanStack Query.
  const [view, setView] = useState<TeamCalendarView>("week");
  const [start, setStart] = useState(() => viewStart("week", new Date()));
  const [selection, select] = useState<TimeSelection | null>(null);
  const [query, setQuery] = useState("");
  const [exportOpen, setExportOpen] = useState(false);
  const data = useTeamTimeCalendar(view, start);
  const anchor = new Date(start + "T12:00:00");

  const changeView = (next: TeamCalendarView) => {
    if (next === view) return;
    setStart(switchViewStart(next, start, data.today));
    setView(next);
  };
  const people = useMemo(() => {
    const q = query.trim().toLowerCase();
    const everyone = data.people.map((p) => ({ email: p.email, label: [p.name || p.email, p.emp_id].filter(Boolean).join(" · ") }));
    return q ? everyone.filter((e) => e.label.toLowerCase().includes(q) || e.email.includes(q)) : everyone;
  }, [data.people, query]);
  // A new search starts at the first page; changing the week or month keeps the same people on screen.
  const pagination = useClientPagination(people, { resetKeys: [query] });
  const holidayByDay = useMemo(() => mandatoryHolidays(data.holidays), [data.holidays]);
  const periodLabel = view === "month"
    ? anchor.toLocaleDateString("en-GB", { month: "long", year: "numeric" })
    : `${shortDate(start)} – ${shortDate(data.days[6])}`;

  const range: TeamTimeRange = {
    days: data.days, today: data.today, hoursByEmail: data.hoursByEmail, pending: data.pending, absencesByEmail: data.absencesByEmail, holidayByDay,
    onSelect: select,
    onSelectPerson: (person: TeamTimePerson) => select({
      ...person, start: data.days[0], end: data.days[data.days.length - 1], approved: monthTotal(data.hoursByEmail[person.email], data.days), context: periodLabel,
    }),
  };

  return (
    <section className="wt-list-workspace" aria-label={COPY.title}>
      <TeamTimeToolbar
        view={view}
        onViewChange={changeView}
        periodLabel={periodLabel}
        onShift={(by) => setStart(viewStart(view, anchor, by))}
        onToday={() => setStart(viewStart(view, new Date()))}
        canGoForward={start < viewStart(view, new Date())}
        query={query}
        onQueryChange={setQuery}
        count={data.loading ? undefined : COPY.count(people.length)}
        onExport={() => setExportOpen(true)}
        onRefresh={data.reload}
        refreshing={data.refreshing}
      />
      {data.error ? (
        <EmptyState title={data.error} description={COPY.failedDescription} action={<Button variant="outline" onClick={data.reload}>{COPY.retry}</Button>} />
      ) : data.loading ? (
        <div role="status" aria-label={COPY.loading}><TableRowsSkeleton rows={8} columns={8} /></div>
      ) : !people.length ? (
        query.trim()
          ? <EmptyState title={COPY.empty} description={COPY.emptyDescription} action={<Button variant="outline" onClick={() => setQuery("")}>{COPY.clearSearch}</Button>} />
          : <EmptyState title={COPY.noPeopleTitle} description={COPY.noPeopleDescription} />
      ) : (
        <>
          <TeamTimeLegend holidays={data.holidays} view={view} />
          <div className={cn(view === "week" && "max-md:hidden")}><TeamTimeGrid people={pagination.pageItems} range={range} compact={view === "month"} /></div>
          {view === "week" ? <div className="md:hidden"><TeamTimeRecords people={pagination.pageItems} range={range} /></div> : null}
          <p className="border-t border-wt-border px-4 py-2 text-xs text-wt-text-muted">{COPY.hint}</p>
        </>
      )}
      {!data.loading && pagination.showPagination ? (
        <ListPagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          rangeStart={pagination.rangeStart}
          rangeEnd={pagination.rangeEnd}
          pageSize={pagination.pageSize}
          pageSizeOptions={pagination.pageSizeOptions}
          onPageChange={pagination.setPage}
          onPageSizeChange={pagination.setPageSize}
        />
      ) : null}
      {selection ? <TeamTimeDetails selection={selection} onClose={() => select(null)} /> : null}
      {/* Mounted only while open so the filters reset to the calendar's current month each time. */}
      {exportOpen ? <TimelogReportDialog open initialMonth={{ year: anchor.getFullYear(), month: anchor.getMonth() }} onClose={() => setExportOpen(false)} /> : null}
    </section>
  );
}
