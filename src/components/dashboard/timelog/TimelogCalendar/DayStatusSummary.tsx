import { Check, Clock, PencilLine, X, type LucideIcon } from "lucide-react";
import type { CalendarDayInfo } from "@/hooks/timelog/useDayTimelog.types";
import { TIMELOG_CALENDAR_COPY as COPY } from "@/constants/nonWorkingDay";
import { cn } from "@/lib/utils";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function StatusLine({ icon: Icon, hours, word, title, className }: {
  icon: LucideIcon; hours: number; word: string; title: string; className: string;
}) {
  return (
    <span title={title} className={cn("flex w-fit max-w-full items-center gap-1 text-[11px] leading-tight font-semibold whitespace-nowrap tabular-nums", className)}>
      <Icon className="size-3 shrink-0" strokeWidth={2.5} aria-hidden />
      {hours}h
      {/* The word needs room; in a narrow cell the icon and the legend carry it. */}
      <span className="hidden truncate @min-[5.25rem]:inline">{word}</span>
    </span>
  );
}

/**
 * What a calendar day holds, by status: approved hours in green, hours still waiting for a manager in indigo, drafts
 * in amber, rejected in red. A day can show more than one line.
 */
export function DayStatusSummary({ day }: { day: CalendarDayInfo }) {
  return (
    <span className="flex flex-col gap-0.5">
      {day.approvedCount > 0 ? (
        <StatusLine icon={Check} hours={day.approvedHours} word={COPY.approved} className="text-emerald-700 dark:text-emerald-300"
          title={plural(day.approvedCount, "approved entry", "approved entries")} />
      ) : null}
      {day.pendingCount > 0 ? (
        <StatusLine icon={Clock} hours={day.pendingHours} word={COPY.pending} className="text-indigo-700 dark:text-indigo-300"
          title={`${plural(day.pendingCount, "entry", "entries")} ${COPY.pendingTitle}`} />
      ) : null}
      {day.draftCount > 0 ? (
        <StatusLine icon={PencilLine} hours={day.draftHours} word={COPY.draft} className="text-amber-700 dark:text-amber-400"
          title={plural(day.draftCount, "draft", "drafts")} />
      ) : null}
      {day.rejectedCount > 0 ? (
        <span title={`${day.rejectedCount} ${COPY.rejected}`} className="flex items-center gap-1 text-[11px] leading-tight font-semibold whitespace-nowrap text-rose-600 dark:text-rose-400">
          <X className="size-3 shrink-0" strokeWidth={2.5} aria-hidden />
          {day.rejectedCount}
          <span className="hidden truncate @min-[5.25rem]:inline">{COPY.rejected}</span>
        </span>
      ) : null}
    </span>
  );
}
