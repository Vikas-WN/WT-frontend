import { WhosOutDayPeople } from "@/components/dashboard/whos-out/WhosOutDayPeople";
import { CALENDAR_COPY } from "@/constants/whosOutCalendar";
import type { WhosOut } from "@/hooks/calendar/useWhosOut";

/** Details for the picked day, beside the calendar. */
export function WhosOutDayPanel({ day, out }: { day: string | null; out: WhosOut }) {
  if (!day) return <p className="p-4 text-sm text-wt-text-muted">{CALENDAR_COPY.panelPick}</p>;
  const occurrences = out.occByDay.get(day) ?? [];
  return (
    <section className="space-y-3 p-4" aria-live="polite">
      <div>
        <h2 className="text-base font-semibold text-wt-text">{new Date(`${day}T00:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</h2>
        <p className="text-sm text-wt-text-muted">{day === out.todayIso ? `${CALENDAR_COPY.today} · ` : ""}{CALENDAR_COPY.peopleOut(occurrences.length)}</p>
      </div>
      <WhosOutDayPeople occurrences={occurrences} holiday={out.holidaysByDay.get(day)} />
    </section>
  );
}
