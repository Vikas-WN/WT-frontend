import { TEAM_CALENDAR_PENDING_CLASS } from "@/constants/teamTimeCalendar";
import { cn } from "@/lib/utils";
import { teamCalendarCell } from "@/utils/timelog/teamCalendar";
import { KIND_STYLE, cellPendingText, cellText, cellTitle } from "@/utils/timelog/teamCalendarText";
import type { TeamTimePerson, TeamTimeRange } from "./TeamTimeGrid";

/** One person on one day. It says what the day holds, and opens that day's entries. */
export function TeamTimeCell({ person, day, range, compact, className }: { person: TeamTimePerson; day: string; range: TeamTimeRange; compact: boolean; className?: string }) {
  const hours = range.hoursByEmail[person.email]?.[day];
  const pending = range.pending[person.email]?.[day] ?? 0;
  const cell = teamCalendarCell({ day, today: range.today, hours, absences: range.absencesByEmail[person.email] ?? [], holidays: range.holidayByDay });
  const waiting = `${pending}h waiting`;
  const label = pending ? [person.label, day, cell.tag, waiting].filter(Boolean).join(" · ") : cellTitle(cell, person.label, day);
  const context = pending ? waiting : cell.title || KIND_STYLE[cell.kind].label;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => range.onSelect({ ...person, start: day, end: day, approved: hours ?? 0, context: [cell.tag, context].filter(Boolean).join(" · ") })}
      className={cn(
        "grid min-h-9 w-full cursor-pointer place-items-center rounded px-0.5 text-xs font-medium tabular-nums outline-none hover:ring-1 hover:ring-wt-border-md focus-visible:ring-2 focus-visible:ring-wt-brand",
        pending ? TEAM_CALENDAR_PENDING_CLASS : KIND_STYLE[cell.kind].className,
        className
      )}
    >
      {pending ? cellPendingText(cell.hours, pending, compact) : cellText(cell, compact)}
      {cell.tag ? <span className="-mt-0.5 text-2xs leading-none">{cell.tag}</span> : null}
    </button>
  );
}
