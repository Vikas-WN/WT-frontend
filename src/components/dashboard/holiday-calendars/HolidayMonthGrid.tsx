import { DAY_KIND } from "@/constants/dayKinds";
import { HOLIDAY_WEEKDAYS } from "@/constants/holidayCalendarView";
import { cn } from "@/lib/utils";
import type { YearMonth } from "@/utils/holidayYearCalendar";

/** One month: holiday names sit in their day (a dot on a phone, with the list below), weekends are quiet, today is marked. */
export function HolidayMonthGrid({ data, year, today }: { data: YearMonth; year: number; today: Date }) {
  const isThisMonth = today.getFullYear() === year && today.getMonth() === data.month;
  return (
    <div>
      <div className="grid grid-cols-7 border-b border-wt-border" aria-hidden>
        {HOLIDAY_WEEKDAYS.map((name) => <div key={name} className="px-2 py-1.5 text-xs font-medium text-wt-text-muted">{name}</div>)}
      </div>
      <div className="-mb-px grid grid-cols-7">
        {data.cells.map((day, index) => {
          const weekend = index % 7 >= 5;
          const holidays = data.holidays.filter((holiday) => holiday.dayOfMonth === day);
          const isToday = isThisMonth && today.getDate() === day;
          return (
            <div key={index} className={cn("flex min-h-12 min-w-0 flex-col gap-1 border-b border-r border-wt-border p-1.5 [&:nth-child(7n)]:border-r-0 sm:min-h-24", (weekend || day === null) && "bg-wt-surface-2")}>
              {day === null ? null : (
                <span className={cn("grid size-6 place-items-center rounded-md text-xs font-medium tabular-nums", isToday ? "bg-wt-brand text-wt-brand-text" : weekend ? "text-wt-text-muted" : "text-wt-text")}>{day}</span>
              )}
              {holidays.map((holiday) => {
                const kind = holiday.optional ? DAY_KIND.optionalHoliday : DAY_KIND.holiday;
                return (
                  <span key={holiday.name} title={holiday.note ? `${holiday.name}: ${holiday.note}` : holiday.name}>
                    <span className={cn("line-clamp-3 rounded-md px-1.5 py-0.5 text-xs font-medium [overflow-wrap:anywhere] max-sm:hidden", kind.chip)}>{holiday.name}</span>
                    <span className={cn("ml-2 block size-2 rounded-full sm:hidden", kind.dot)} aria-hidden />
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
