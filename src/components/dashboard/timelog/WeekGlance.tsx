import { ADD_TIME_COPY } from "@/constants/addTimelog";
import type { CalendarDayInfo } from "@/hooks/timelog/useDayTimelog.types";
import { cn } from "@/lib/utils";
import { formatDuration } from "@/utils/timelog/entryTimes";
import { weekDayNote, type WeekDayNote } from "@/utils/timelog/weekDayNote";
import { fillShares, weekTotals } from "@/utils/timelog/weekProgress";

const COPY = ADD_TIME_COPY.week;
const shortDate = (date: Date) => date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const longDate = (date: Date) => date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

const NOTE_CLASS: Record<WeekDayNote["kind"], string> = {
  fix: "font-medium text-wt-danger",
  missing: "font-medium text-wt-warning",
  drafts: "font-medium text-wt-warning",
  holiday: "font-medium text-wt-accent",
  leave: "font-medium text-wt-info",
  done: "text-wt-success",
  toGo: "text-wt-text-muted",
  off: "text-wt-text-muted",
  upcoming: "text-wt-text-muted",
};

function noteText(note: WeekDayNote): string {
  switch (note.kind) {
    case "fix": return COPY.note.fix(note.count);
    case "holiday": case "leave": return note.name;
    case "drafts": case "missing": case "toGo": return COPY.note[note.kind](note.hours);
    default: return COPY.note[note.kind];
  }
}

type Props = { days: CalendarDayInfo[]; selectedDate: string | null; onSelectDate: (dateKey: string) => void };

/** The chosen week at a glance: hours per day, what is missing, and holidays and leave in their place. Each day opens it. */
export function WeekGlance({ days, selectedDate, onSelectDate }: Props) {
  const totals = weekTotals(days);
  const toGo = Math.max(0, Math.round((totals.usual - totals.submitted) * 100) / 100);
  return (
    <section aria-label={COPY.label} className="wt-list-workspace">
      <div className="wt-list-heading">
        <h2 className="text-sm font-semibold text-wt-text tabular-nums">{shortDate(days[0].date)} – {shortDate(days[days.length - 1].date)}</h2>
        <p className="flex flex-wrap items-baseline gap-x-3 text-sm text-wt-text-muted tabular-nums">
          <span><span className="font-semibold text-wt-text">{formatDuration(totals.submitted)}</span> {COPY.submitted}{totals.usual > 0 ? ` ${COPY.ofUsual(totals.usual)}` : ""}</span>
          {totals.drafts > 0 ? <span className="font-medium text-wt-warning">{COPY.drafts(totals.drafts)}</span>
            : totals.usual > 0 && toGo === 0 ? <span className="font-medium text-wt-success">{COPY.complete}</span>
              : totals.usual > 0 ? <span>{COPY.toGo(toGo)}</span> : null}
        </p>
      </div>
      <div className="grid grid-cols-7 divide-x divide-wt-border">
        {days.map((day) => {
          const shares = fillShares(day, day.usualHours);
          const logged = day.approvedHours + day.pendingHours + day.draftHours;
          const note = noteText(weekDayNote(day));
          return (
            <button
              key={day.dateKey}
              type="button"
              disabled={day.isFuture}
              aria-pressed={selectedDate === day.dateKey}
              aria-label={`${COPY.dayLabel(longDate(day.date), logged)}${note ? `, ${note}` : ""}`}
              onClick={() => onSelectDate(day.dateKey)}
              className={cn(
                "flex min-w-0 flex-col gap-1 px-1 py-2 text-center transition-colors duration-[var(--wt-duration-fast)] sm:px-3 sm:py-2.5 sm:text-left",
                "outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-[var(--wt-brand)] enabled:cursor-pointer enabled:hover:bg-wt-surface-2 disabled:cursor-default",
                selectedDate === day.dateKey && "bg-wt-brand-soft enabled:hover:bg-wt-brand-soft"
              )}
            >
              <span className={cn("truncate text-xs text-wt-text-muted", day.isToday && "font-semibold text-wt-brand")}>
                <span className="max-sm:hidden">{day.date.toLocaleDateString("en-GB", { weekday: "short" })} </span>
                <span className="sm:hidden">{day.date.toLocaleDateString("en-GB", { weekday: "narrow" })} </span>
                {day.day}
              </span>
              <span className={cn("text-sm font-semibold tabular-nums sm:text-lg", logged ? "text-wt-text" : "text-wt-text-muted")}>
                {logged || !day.isFuture ? formatDuration(logged) : "–"}
              </span>
              <span className="flex h-1 overflow-hidden rounded-full bg-wt-surface-3" aria-hidden>
                <span className="wt-fill-w bg-wt-success-solid" style={{ width: `${shares.approved}%` }} />
                <span className="wt-fill-w bg-wt-brand" style={{ width: `${shares.pending}%` }} />
                <span className="wt-fill-w bg-wt-warning-solid" style={{ width: `${shares.draft}%` }} />
              </span>
              <span className={cn("min-h-4 truncate text-2xs leading-4 sm:text-xs", NOTE_CLASS[weekDayNote(day).kind])} title={note || undefined}>{note}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
