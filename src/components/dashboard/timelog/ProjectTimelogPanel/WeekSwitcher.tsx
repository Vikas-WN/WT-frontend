import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PROJECT_TIMELOG_COPY as COPY } from "@/constants/projectTimelogs";
import { inputValueToApiDate } from "@/utils/apiDate";
import { reviewWeek } from "@/utils/timelog/teamCalendar";
import { toIsoDateKey } from "@/utils/timelog/weekDates";

type WeekSwitcherProps = { fromDate: string; toDate: string; onChange: (fromDate: string, toDate: string) => void };

const shortDate = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** The week on screen, with the weeks before and after it. It never goes past the current week. */
export function WeekSwitcher({ fromDate, toDate, onChange }: WeekSwitcherProps) {
  const start = toIsoDateKey(fromDate);
  const canGoForward = start < reviewWeek(new Date())[0];
  const show = (days: string[]) => onChange(inputValueToApiDate(days[0]), inputValueToApiDate(days[6]));
  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="icon-sm" type="button" aria-label={COPY.previousWeek} onClick={() => show(reviewWeek(new Date(`${start}T12:00:00`), -1))}>
        <ChevronLeft className="size-4" aria-hidden />
      </Button>
      <span aria-live="polite" className="text-center text-sm font-medium text-wt-text tabular-nums">{shortDate(start)} – {shortDate(toIsoDateKey(toDate))}</span>
      <Button variant="ghost" size="icon-sm" type="button" aria-label={COPY.nextWeek} disabled={!canGoForward} onClick={() => show(reviewWeek(new Date(`${start}T12:00:00`), 1))}>
        <ChevronRight className="size-4" aria-hidden />
      </Button>
      {canGoForward ? <Button variant="outline" size="sm" type="button" onClick={() => show(reviewWeek(new Date()))}>{COPY.thisWeek}</Button> : null}
    </div>
  );
}
