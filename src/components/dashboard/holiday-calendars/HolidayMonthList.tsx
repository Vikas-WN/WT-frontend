import { DAY_KIND } from "@/constants/dayKinds";
import { HOLIDAY_MONTH_COPY as COPY, HOLIDAY_MONTH_NAMES } from "@/constants/holidayCalendarView";
import { cn } from "@/lib/utils";
import type { YearMonth } from "@/utils/holidayYearCalendar";

/** The month's holidays as a list, beside the calendar or under it. */
export function HolidayMonthList({ data }: { data: YearMonth }) {
  return (
    <section className="p-4" aria-live="polite">
      <h2 className="text-sm font-semibold text-wt-text">{COPY.listTitle(HOLIDAY_MONTH_NAMES[data.month])}</h2>
      {data.holidays.length === 0 ? (
        <p className="mt-2 text-sm text-wt-text-muted">{COPY.empty}</p>
      ) : (
        <ul className="mt-1 divide-y divide-wt-border">
          {data.holidays.map((holiday) => (
            <li key={`${holiday.dayOfMonth}-${holiday.name}`} className="flex items-start gap-3 py-2.5">
              <span className="w-14 shrink-0 text-sm text-wt-text-muted tabular-nums">{holiday.weekday} {holiday.dayOfMonth}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-wt-text [overflow-wrap:anywhere]">{holiday.name}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-xs text-wt-text-muted">
                  <span className={cn("size-2 shrink-0 rounded-full", (holiday.optional ? DAY_KIND.optionalHoliday : DAY_KIND.holiday).dot)} aria-hidden />
                  {holiday.note || (holiday.optional ? COPY.optional : COPY.mandatory)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
