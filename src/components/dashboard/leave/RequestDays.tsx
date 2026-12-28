import { DAY_KIND } from "@/constants/dayKinds";
import { LEAVE_PAGE_COPY } from "@/constants/leavePage";
import { cn } from "@/lib/utils";
import type { DayStrip, StripDay } from "@/utils/requests/dayStrip";

const COPY = LEAVE_PAGE_COPY.plan;
const weekday = (date: Date) => date.toLocaleDateString("en-GB", { weekday: "short" });

function dayLook(day: StripDay): { className: string; word: string } {
  if (day.off === "holiday") return { className: DAY_KIND.holiday.chip, word: COPY.holiday };
  if (day.off === "weekend") return { className: "text-wt-text-faint", word: COPY.weekend };
  return { className: DAY_KIND.leave.chip, word: day.taken === 0.5 ? COPY.half : COPY.full };
}

/** The days between the two dates: which are taken, and which are a weekend or a holiday. */
export function RequestDays({ strip }: { strip: DayStrip | null }) {
  if (!strip) return null;
  return (
    <ul aria-label={COPY.dates} className="flex flex-wrap gap-1">
      {strip.days.map((day) => {
        const { className, word } = dayLook(day);
        return (
          <li key={day.iso} className={cn("flex min-w-14 flex-col items-center rounded-lg px-1.5 py-1 text-xs", className)}>
            <span>{weekday(day.date)}</span>
            <span className="text-sm font-semibold tabular-nums">{day.date.getDate()}</span>
            <span className="text-2xs">{word}</span>
          </li>
        );
      })}
      {strip.hidden ? <li className="self-center px-2 text-xs text-wt-text-muted">{COPY.more(strip.hidden)}</li> : null}
    </ul>
  );
}
