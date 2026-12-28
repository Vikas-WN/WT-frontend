"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { Button } from "@/components/ui/button";
import { LINK_CLASS } from "@/components/dashboard/ui/uiLayout";
import { TEAM_CALENDAR_COPY as COPY } from "@/constants/teamTimeCalendar";
import { cn } from "@/lib/utils";
import { formatSummaryHours } from "@/utils/timelog/monthWeeks";
import { isWeekend, monthTotal, type TeamCalendarAbsence } from "@/utils/timelog/teamCalendar";
import { TeamTimeCell } from "./TeamTimeCell";
import type { TimeSelection } from "./TeamTimeDetails";

export type TeamTimePerson = { email: string; label: string };

/** The days on screen and what everyone did on them. */
export type TeamTimeRange = {
  days: string[];
  today: string;
  hoursByEmail: Record<string, Record<string, number>>;
  pending: Record<string, Record<string, number>>;
  absencesByEmail: Record<string, TeamCalendarAbsence[]>;
  holidayByDay: Record<string, string>;
  onSelect: (selection: TimeSelection) => void;
  /** The whole week or month of one person. */
  onSelectPerson: (person: TeamTimePerson) => void;
};

type Props = { people: TeamTimePerson[]; range: TeamTimeRange; compact: boolean };

function totalsOf(person: TeamTimePerson, range: TeamTimeRange) {
  return {
    approved: monthTotal(range.hoursByEmail[person.email], range.days),
    waiting: monthTotal(range.pending[person.email], range.days),
  };
}

function ReviewButton({ person, waiting, range }: { person: TeamTimePerson; waiting: number; range: TeamTimeRange }) {
  if (waiting <= 0) return null;
  return (
    <Button variant="outline" size="xs" type="button" onClick={() => range.onSelectPerson(person)} aria-label={`${COPY.reviewAria} ${person.label}`}>
      {COPY.review} {formatSummaryHours(waiting)}h
    </Button>
  );
}

function DayHead({ day, range }: { day: string; range: TeamTimeRange }) {
  const holiday = range.holidayByDay[day];
  return (
    <th scope="col" title={holiday} className={cn("border-b border-wt-border px-1 py-1.5 text-center font-medium", isWeekend(day) && "text-wt-text-faint", holiday && "text-wt-accent", day === range.today && "text-wt-brand")}>
      <span className="block text-2xs">{new Date(`${day}T00:00:00`).toLocaleString("en-GB", { weekday: "short" })}</span>
      <span className="block tabular-nums">{Number(day.slice(8))}</span>
    </th>
  );
}

/** Everyone against the days of a week or month. The first and last columns stay in view. */
export function TeamTimeGrid({ people, range, compact }: Props) {
  return (
    // `isolate`: the sticky columns need z-indexes of their own that never compete with the app header.
    <div className="wt-flush isolate max-h-[min(72vh,680px)] overflow-auto" tabIndex={0} role="region" aria-label={COPY.views}>
      <table className="w-max min-w-full border-separate border-spacing-0 text-xs">
        <thead className="sticky top-0 z-20 bg-wt-surface-2 text-wt-text-muted">
          <tr>
            <th scope="col" className="sticky left-0 z-30 min-w-[12rem] border-b border-r border-wt-border bg-wt-surface-2 px-4 py-2 text-left font-medium">{COPY.person}</th>
            {range.days.map((day) => <DayHead key={day} day={day} range={range} />)}
            <th scope="col" className="sticky right-0 z-30 border-b border-l border-wt-border bg-wt-surface-2 px-4 py-2 text-right font-medium">{COPY.total}</th>
          </tr>
        </thead>
        <tbody>
          {people.map((person) => {
            const { approved, waiting } = totalsOf(person, range);
            return (
              <tr key={person.email}>
                <th scope="row" className="sticky left-0 z-10 max-w-[15rem] border-b border-r border-wt-border bg-wt-surface-1 px-4 py-1 text-left font-medium">
                  <WithFace name={person.label.split(" · ")[0]} who={personKey({ email: person.email })} size="xs"><button type="button" onClick={() => range.onSelectPerson(person)} title={person.label} className={cn(LINK_CLASS, "block min-h-6 max-w-full cursor-pointer truncate text-left text-sm")}>{person.label}</button></WithFace>
                </th>
                {range.days.map((day) => (
                  <td key={day} className="border-b border-wt-border p-0.5"><TeamTimeCell person={person} day={day} range={range} compact={compact} className={compact ? "min-w-9" : "min-w-24"} /></td>
                ))}
                <td className="sticky right-0 z-10 border-b border-l border-wt-border bg-wt-surface-1 px-4 py-1 tabular-nums">
                  <span className="flex items-center justify-end gap-3">
                    <ReviewButton person={person} waiting={waiting} range={range} />
                    <span className="min-w-8 text-right text-sm font-semibold text-wt-text">{formatSummaryHours(approved)}</span>
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** The same week on a phone: one person after the other, with their seven days below the name. */
export function TeamTimeRecords({ people, range }: Omit<Props, "compact">) {
  return (
    <ul className="wt-record-list wt-flush">
      {people.map((person) => {
        const { approved, waiting } = totalsOf(person, range);
        return (
          <li key={person.email} className="wt-record-card">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <WithFace name={person.label.split(" · ")[0]} who={personKey({ email: person.email })} size="xs"><button type="button" onClick={() => range.onSelectPerson(person)} className={cn(LINK_CLASS, "block min-h-6 max-w-full cursor-pointer truncate text-left text-sm")}>{person.label}</button></WithFace>
                <p className="text-xs text-wt-text-muted tabular-nums">
                  {approved ? COPY.approvedHours(formatSummaryHours(approved)) : COPY.noneApproved}{waiting ? ` · ${COPY.waitingHours(formatSummaryHours(waiting))}` : ""}
                </p>
              </div>
              <ReviewButton person={person} waiting={waiting} range={range} />
            </div>
            <div className="mt-2 grid grid-cols-7 gap-0.5">
              {range.days.map((day) => (
                <div key={day} className="min-w-0 text-center">
                  <span className="block text-2xs text-wt-text-muted" aria-hidden>{new Date(`${day}T00:00:00`).toLocaleString("en-GB", { weekday: "narrow" })} {Number(day.slice(8))}</span>
                  <TeamTimeCell person={person} day={day} range={range} compact />
                </div>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
