"use client";

import { useMemo, useState } from "react";
import { TeamTimeDetails, type TimeSelection } from "./TeamTimeDetails";
import { TeamTimeToolbar } from "./TeamTimeToolbar";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { TEAM_CALENDAR_COPY, TEAM_CALENDAR_KINDS, TEAM_CALENDAR_PENDING_CLASS } from "@/constants/teamTimeCalendar";
import { useClientPagination } from "@/hooks/useClientPagination";
import { useTeamTimeCalendar } from "@/hooks/timelog/useTeamTimeCalendar";
import { cn } from "@/lib/utils";
import { TimelogReportDialog } from "@/components/dashboard/timelog/TimelogReportDialog";
import { formatSummaryHours } from "@/utils/timelog/monthWeeks";
import { KIND_STYLE, cellPendingText, cellText, cellTitle } from "@/utils/timelog/teamCalendarText";
import {
  isWeekend,
  mandatoryHolidays,
  monthTotal,
  switchViewStart,
  teamCalendarCell,
  viewStart,
  type TeamCalendarView,
} from "@/utils/timelog/teamCalendar";

export function TeamTimeCalendar() {
  // UI state only: which range is on screen. Server data stays in TanStack Query.
  const [view, setView] = useState<TeamCalendarView>("week");
  const [start, setStart] = useState(() => viewStart("week", new Date()));
  const anchor = new Date(start + "T12:00:00");
  const month = { year: anchor.getFullYear(), month: anchor.getMonth() };
  const data = useTeamTimeCalendar(view, start);
  const shift = (by: number) => setStart(viewStart(view, anchor, by));
  const changeView = (next: TeamCalendarView) => {
    if (next === view) return;
    setStart(switchViewStart(next, start, data.today));
    setView(next);
  };
  const [selection, select] = useState<TimeSelection | null>(null);
  const [query, setQuery] = useState("");
  const [exportOpen, setExportOpen] = useState(false);
  const compact = view === "month";
  const holidayByDay = useMemo(() => mandatoryHolidays(data.holidays), [data.holidays]);
  const people = useMemo(() => {
    const q = query.trim().toLowerCase();
    const everyone = data.people.map((p) => ({ email: p.email, label: [p.name || p.email, p.emp_id].filter(Boolean).join(" · ") }));
    return q ? everyone.filter((e) => e.label.toLowerCase().includes(q) || e.email.includes(q)) : everyone;
  }, [data.people, query]);
  // A new search starts at the first page; changing the week or month keeps the same people on screen.
  const pagination = useClientPagination(people, { resetKeys: [query] });
  const periodLabel = view === "month"
    ? anchor.toLocaleDateString("en-GB", { month: "long", year: "numeric" })
    : [start, data.days[6]].map((day) =>
        new Date(day + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
      ).join(" – ");

  return (
    <div className="space-y-4">
      <TeamTimeToolbar
        view={view}
        onViewChange={changeView}
        periodLabel={periodLabel}
        onShift={shift}
        canGoForward={start < viewStart(view, new Date())}
        query={query}
        onQueryChange={setQuery}
        onExport={() => setExportOpen(true)}
        onRefresh={data.reload}
        refreshing={data.refreshing}
      />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-wt-text-muted">
        {TEAM_CALENDAR_KINDS.filter((k) => k.kind !== "future").map((k) => (
          <span key={k.kind} className="inline-flex items-center gap-1.5">
            <span className={cn("inline-grid h-5 min-w-5 place-items-center rounded px-1 text-[0.6875rem] font-semibold", k.className)}>
              {k.symbol || " "}
            </span>
            {k.label}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <span className={cn("inline-grid h-5 min-w-5 place-items-center rounded px-1 text-[0.6875rem] font-semibold", TEAM_CALENDAR_PENDING_CLASS)}>4</span>
          {TEAM_CALENDAR_COPY.pendingLegend}
        </span>
      </div>

      <div className="text-xs text-wt-text-muted">
        <span className="font-medium text-wt-text">{TEAM_CALENDAR_COPY.holidaysHeading[view]}: </span>
        {data.holidays.length
          ? data.holidays
              .map((h) => `${h.date.slice(8)}/${h.date.slice(5, 7)} ${h.name}${h.is_optional ? ` (${TEAM_CALENDAR_COPY.optionalSuffix})` : ""}`)
              .join(" · ")
          : TEAM_CALENDAR_COPY.noHolidays[view]}
      </div>

      {data.error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{data.error}</div>
      ) : null}

      {data.loading ? (
        <SectionLoading className="py-10" label={TEAM_CALENDAR_COPY.loading} />
      ) : !people.length ? (
        <p className="py-10 text-center text-sm text-wt-text-muted">{TEAM_CALENDAR_COPY.empty}</p>
      ) : (
        // `isolate`: the sticky header/first column use z-20/z-30. Without their own stacking context those values compete with
        // the app header (z-20), so the table painted over the notification panel that drops down from it.
        <div className="isolate max-h-[min(70vh,640px)] overflow-auto rounded-xl border border-wt-border">
          <table className="w-max min-w-full border-separate border-spacing-0 text-xs">
            <thead className="sticky top-0 z-20 bg-wt-surface-1">
              <tr>
                <th className="sticky left-0 z-30 min-w-[11rem] border-b border-wt-border bg-wt-surface-1 px-3 py-2 text-left font-semibold">
                  {TEAM_CALENDAR_COPY.person}
                </th>
                {data.days.map((day) => {
                  const holiday = holidayByDay[day];
                  const weekend = isWeekend(day);
                  const weekday = new Date(`${day}T00:00:00`).toLocaleString(undefined, { weekday: "narrow" });
                  return (
                    <th
                      key={day}
                      title={holiday ?? undefined}
                      className={cn(
                        "min-w-9 border-b border-wt-border px-1 py-1.5 text-center font-medium",
                        weekend && "bg-wt-surface-2 text-wt-text-faint",
                        holiday && "bg-amber-500/20 text-amber-800 dark:text-amber-300",
                        day === data.today && "text-[var(--wt-brand)]"
                      )}
                    >
                      <div className="text-[0.625rem] uppercase">{weekday}</div>
                      <div className="tabular-nums">{Number(day.slice(8))}</div>
                    </th>
                  );
                })}
                <th className="sticky right-0 z-30 border-b border-l border-wt-border bg-wt-surface-1 px-3 py-2 text-right font-semibold">
                  {TEAM_CALENDAR_COPY.total}
                </th>
              </tr>
            </thead>
            <tbody>
              {pagination.pageItems.map((person) => {
                const hours = data.hoursByEmail[person.email];
                const absences = data.absencesByEmail[person.email] ?? [];
                const pendingTotal = data.days.reduce((sum, day) => sum + (data.pending[person.email]?.[day] ?? 0), 0);
                const openWeek = () => select({
                  ...person, start: data.days[0], end: data.days[data.days.length - 1],
                  approved: monthTotal(hours, data.days), context: periodLabel,
                });
                return (
                  <tr key={person.email} className="hover:bg-wt-surface-2/50">
                    <td className="sticky left-0 z-10 max-w-[14rem] truncate border-b border-wt-border bg-wt-surface-1 px-3 py-1.5 font-medium" title={person.label}>
                      <button type="button" onClick={openWeek} className="underline decoration-dotted underline-offset-4 hover:decoration-solid">{person.label}</button>
                    </td>
                    {data.days.map((day) => {
                      const pending = data.pending[person.email]?.[day] ?? 0;
                      const cell = teamCalendarCell({ day, today: data.today, hours: hours?.[day], absences, holidays: holidayByDay });
                      const label = pending
                        ? [person.label, day, cell.tag, pending + "h pending"].filter(Boolean).join(" · ")
                        : cellTitle(cell, person.label, day);
                      const context = pending ? pending + "h pending" : cell.title || KIND_STYLE[cell.kind].label;
                      return (
                        <td key={day} className="border-b border-wt-border p-0.5 text-center" title={label}>
                          <button
                            type="button"
                            aria-label={label}
                            onClick={() => select({
                              ...person, start: day, end: day, approved: hours?.[day] ?? 0,
                              context: [cell.tag, context].filter(Boolean).join(" · "),
                            })}
                            className={cn(
                              "grid min-h-9 w-full cursor-pointer place-items-center rounded px-0.5 text-[0.6875rem] font-semibold tabular-nums hover:ring-2 hover:ring-blue-400 focus-visible:ring-2 focus-visible:ring-blue-500",
                              compact ? "min-w-11" : "min-w-20",
                              pending ? TEAM_CALENDAR_PENDING_CLASS : KIND_STYLE[cell.kind].className
                            )}>
                            {pending ? cellPendingText(cell.hours, pending, compact) : cellText(cell)}
                            {cell.tag ? <span className="-mt-1 text-[0.5rem] font-medium opacity-80">{cell.tag}</span> : null}
                          </button>
                        </td>
                      );
                    })}
                    <td className="sticky right-0 z-10 border-b border-l border-wt-border bg-wt-surface-1 px-3 py-1.5 text-right font-semibold tabular-nums">
                      <button type="button" onClick={openWeek} aria-label={`${person.label} ${TEAM_CALENDAR_COPY.periodTimelogs}`} className="hover:underline">
                        {formatSummaryHours(monthTotal(hours, data.days))}
                      </button>
                      {pendingTotal > 0 && (
                        <button type="button" onClick={openWeek} aria-label={`${TEAM_CALENDAR_COPY.reviewAria} ${person.label}`}
                          className={cn("mt-1 block w-full whitespace-nowrap rounded px-1.5 py-0.5 text-[0.6875rem] font-semibold hover:ring-2 hover:ring-amber-400", TEAM_CALENDAR_PENDING_CLASS)}>
                          {TEAM_CALENDAR_COPY.review} {formatSummaryHours(pendingTotal)}h
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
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
      <p className="text-xs text-wt-text-muted">{TEAM_CALENDAR_COPY.hint}</p>
      {selection && <TeamTimeDetails selection={selection} onClose={() => select(null)} />}
      {/* Mounted only while open so the filters reset to the calendar's current month each time. */}
      {exportOpen ? <TimelogReportDialog open initialMonth={month} onClose={() => setExportOpen(false)} /> : null}
    </div>
  );
}
