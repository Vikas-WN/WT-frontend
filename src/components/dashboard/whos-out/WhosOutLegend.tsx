import { DAY_KIND } from "@/constants/dayKinds";
import { CALENDAR_COPY, OUT_KINDS } from "@/constants/whosOutCalendar";
import { cn } from "@/lib/utils";

const ITEMS = [
  ...Object.values(OUT_KINDS).map(({ label, dot }) => ({ label, dot })),
  { label: CALENDAR_COPY.legendHoliday, dot: DAY_KIND.holiday.dot },
  { label: CALENDAR_COPY.legendOptional, dot: DAY_KIND.optionalHoliday.dot },
];

export function WhosOutLegend() {
  return (
    <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-wt-text-muted" aria-label={CALENDAR_COPY.legend}>
      {ITEMS.map(({ label, dot }) => (
        <li key={label} className="flex items-center gap-1.5 whitespace-nowrap"><span className={cn("size-2 rounded-full", dot)} aria-hidden />{label}</li>
      ))}
    </ul>
  );
}
