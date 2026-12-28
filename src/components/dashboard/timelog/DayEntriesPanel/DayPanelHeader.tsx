import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import { parseApiDate } from "@/utils/apiDate";
import type { summarizeDay } from "@/utils/timelog/daySummary";
import { formatDuration } from "@/utils/timelog/entryTimes";

const COPY = ADD_TIME_COPY.day;

type Props = {
  selectedDate: string;
  usualHours: number;
  summary: ReturnType<typeof summarizeDay>;
  addDisabled: boolean;
  onAdd: () => void;
};

/** Always one line, so the header keeps its height from day to day. */
function statusLine(usualHours: number, loggedHours: number): string {
  if (usualHours === 0) return COPY.dayOff;
  return loggedHours < usualHours ? COPY.toGo(Math.round((usualHours - loggedHours) * 100) / 100) : COPY.readyToSubmit;
}

export function DayPanelHeader({ selectedDate, usualHours, summary, addDisabled, onAdd }: Props) {
  const date = parseApiDate(selectedDate);
  const isToday = date?.toDateString() === new Date().toDateString();
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-base font-semibold text-wt-text">
          {date?.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long" })}
          {isToday ? <span className="ml-2 text-sm font-medium text-wt-brand">{COPY.today}</span> : null}
        </h2>
        <p className="mt-0.5 text-sm text-wt-text-muted tabular-nums">
          <span className="font-semibold text-wt-text">{formatDuration(summary.loggedHours)}</span> {usualHours > 0 ? COPY.ofUsual(usualHours) : COPY.logged}
          {" · "}
          {summary.complete
            ? <span className="inline-flex items-center gap-1 font-medium text-wt-success"><Check className="size-3.5" aria-hidden />{COPY.complete}</span>
            : statusLine(usualHours, summary.loggedHours)}
        </p>
      </div>
      {/* Once there are drafts, submitting them is the main step. */}
      <Button variant={summary.draftCount > 0 ? "outline" : "brand"} type="button" disabled={addDisabled} onClick={onAdd} className="shrink-0">
        <Plus className="size-4" aria-hidden /> {COPY.add}
      </Button>
    </div>
  );
}
