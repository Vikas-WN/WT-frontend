import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { CONTENT_CARD_CLASS } from "@/components/dashboard/ui/uiLayout";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import type { CalendarDayInfo } from "@/hooks/timelog/useDayTimelog.types";
import { cn } from "@/lib/utils";
import { fillShares, weekTotals } from "@/utils/timelog/weekProgress";

const COPY = ADD_TIME_COPY.week;
const shortDate = (date: Date) => date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const longDate = (date: Date) => date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
const decimalsOf = (hours: number) => (Number.isInteger(hours) ? 0 : 1);

type Props = {
  days: CalendarDayInfo[];
  selectedDate: string | null;
  /** The day whose submit is being played. */
  waveDate: string | null;
  onSelectDate: (dateKey: string) => void;
};

/** The chosen week in one line: hours submitted, and a small bar for each day that also opens it. */
export function WeekGlance({ days, selectedDate, waveDate, onSelectDate }: Props) {
  const totals = weekTotals(days);
  const complete = totals.usual > 0 && totals.submitted >= totals.usual;
  return (
    <section aria-label={COPY.label} className={cn(CONTENT_CARD_CLASS, "flex flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5 py-4")}>
      <div className="min-w-0">
        <p className="text-sm text-wt-text-muted tabular-nums">{shortDate(days[0].date)} – {shortDate(days[days.length - 1].date)}</p>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm text-wt-text-muted">
          <span className="font-[family-name:var(--font-brand)] text-2xl font-semibold tracking-tight text-wt-text">
            <AnimatedNumber value={totals.submitted} decimals={decimalsOf(totals.submitted)} />h
          </span>
          <span>{COPY.submitted}{totals.usual > 0 ? ` ${COPY.ofUsual(totals.usual)}` : ""}</span>
        </p>
        {complete ? (
          <p className="wt-fade-up mt-1 flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            <Check className="size-4" aria-hidden /> {COPY.complete}
          </p>
        ) : totals.drafts > 0 ? (
          <p className="wt-fade-up mt-1 text-sm font-medium text-amber-700 dark:text-amber-400">{COPY.drafts(totals.drafts)}</p>
        ) : (
          // Always one line here, so the strip keeps its height from week to week.
          <p className="mt-1 text-sm text-wt-text-muted">{totals.usual > 0 ? COPY.toGo(totals.usual - totals.submitted) : COPY.dayOff}</p>
        )}
      </div>
      <div className="flex flex-1 justify-between gap-1 sm:max-w-md">
        {days.map((day, index) => {
          const shares = fillShares(day, day.usualHours);
          const logged = day.approvedHours + day.pendingHours + day.draftHours;
          return (
            <button
              key={index}
              type="button"
              data-wave={waveDate === day.dateKey || undefined}
              disabled={day.isFuture}
              aria-pressed={selectedDate === day.dateKey}
              aria-label={COPY.dayLabel(longDate(day.date), logged)}
              onClick={() => onSelectDate(day.dateKey)}
              className={cn(
                "wt-week-day group flex min-w-9 flex-1 flex-col items-center gap-1.5 rounded-xl px-1 py-1.5 transition-colors duration-[var(--wt-duration)]",
                "enabled:hover:bg-wt-surface-2 disabled:cursor-default",
                selectedDate === day.dateKey && "bg-[var(--wt-brand-soft)] enabled:hover:bg-[var(--wt-brand-soft)]"
              )}
            >
              <span className={cn("relative flex h-10 w-2.5 flex-col-reverse overflow-hidden rounded-full",
                day.usualHours > 0 ? "bg-wt-surface-3" : "bg-wt-surface-3/50")}>
                <span className="wt-week-fill flex h-full w-full flex-col-reverse" style={{ "--i": index } as CSSProperties}>
                  <span className="wt-fill-h w-full bg-emerald-500" style={{ height: `${shares.approved}%` }} />
                  <span className="wt-fill-h w-full bg-indigo-500" style={{ height: `${shares.pending}%` }} />
                  <span className="wt-fill-h w-full bg-amber-400" style={{ height: `${shares.draft}%` }} />
                </span>
              </span>
              <span className={cn("text-xs leading-none text-wt-text-muted", day.isToday && "font-semibold text-[var(--wt-brand)]")}>
                {day.date.toLocaleDateString("en-GB", { weekday: "short" })}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
