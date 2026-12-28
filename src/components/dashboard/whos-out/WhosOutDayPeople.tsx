import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import type { CalendarHoliday } from "@/components/dashboard/whos-out/WhosOutCalendar";
import { DAY_KIND } from "@/constants/dayKinds";
import { CALENDAR_COPY, outKind } from "@/constants/whosOutCalendar";
import { cn } from "@/lib/utils";
import { groupByKind, type CalendarOccurrence } from "@/utils/whosOutCalendar";

const orderOf = (type: string) => outKind(type).order;

/** A day's holiday, then everyone who is out, grouped by kind. */
export function WhosOutDayPeople({ occurrences, holiday }: { occurrences: readonly CalendarOccurrence[]; holiday?: CalendarHoliday }) {
  return (
    <div className="space-y-3">
      {holiday ? (
        <p className="flex items-center gap-1.5 text-sm font-medium text-wt-text">
          <span className={cn("size-2 shrink-0 rounded-full", (holiday.is_optional ? DAY_KIND.optionalHoliday : DAY_KIND.holiday).dot)} aria-hidden />
          <span className="min-w-0 [overflow-wrap:anywhere]">{holiday.name}</span>
          <span className="font-normal text-wt-text-muted">{holiday.is_optional ? CALENDAR_COPY.legendOptional : CALENDAR_COPY.legendHoliday}</span>
        </p>
      ) : null}
      {groupByKind(occurrences, orderOf).map(({ type, items }) => (
        <div key={type}>
          <p className="flex items-center gap-1.5 text-xs font-medium text-wt-text-muted">
            <span className={cn("size-2 rounded-full", outKind(type).dot)} aria-hidden />
            {outKind(type).group} <span className="tabular-nums">{items.length}</span>
          </p>
          <ul className="mt-1">
            {items.map(({ person, entry, halfOnDay }, index) => (
              <li key={`${person.email}-${index}`} className="flex items-baseline justify-between gap-3 py-1 text-sm">
                <WithFace name={person.name} who={personKey({ email: person.email })} size="xs"><span className="text-wt-text [overflow-wrap:anywhere]">{person.name}</span></WithFace>
                {(halfOnDay ?? entry.is_half_day) ? <span className="shrink-0 text-xs text-wt-text-muted">{CALENDAR_COPY.halfDay}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
