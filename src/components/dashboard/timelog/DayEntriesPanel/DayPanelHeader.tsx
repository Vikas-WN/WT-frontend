import { Check, Plus } from "lucide-react";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { Button } from "@/components/ui/button";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import { parseApiDate } from "@/utils/apiDate";
import type { summarizeDay } from "@/utils/timelog/daySummary";
import { fillShares } from "@/utils/timelog/weekProgress";
import { HoursRing } from "../HoursRing";

const COPY = ADD_TIME_COPY.day;

type Props = {
  selectedDate: string;
  usualHours: number;
  summary: ReturnType<typeof summarizeDay>;
  addDisabled: boolean;
  waving: boolean;
  onAdd: () => void;
};

/** Always one line, so the header keeps its height from day to day. */
function statusLine(usualHours: number, loggedHours: number): string {
  if (usualHours === 0) return COPY.dayOff;
  return loggedHours < usualHours ? COPY.toGo(usualHours - loggedHours) : COPY.readyToSubmit;
}

export function DayPanelHeader({ selectedDate, usualHours, summary, addDisabled, waving, onAdd }: Props) {
  const date = parseApiDate(selectedDate);
  const isToday = date?.toDateString() === new Date().toDateString();
  const shares = fillShares(summary, usualHours);
  return (
    <div className="flex items-center gap-4">
      <HoursRing submitted={shares.approved + shares.pending} draft={shares.draft} complete={summary.complete} waving={waving}>
        <span className="font-[family-name:var(--font-brand)] text-xl font-semibold tracking-tight text-wt-text">
          <AnimatedNumber value={summary.loggedHours} decimals={Number.isInteger(summary.loggedHours) ? 0 : 1} />h
        </span>
        <span className="mt-1 text-[11px] text-wt-text-muted">{usualHours > 0 ? COPY.ofUsual(usualHours) : COPY.logged}</span>
      </HoursRing>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-wt-text-muted">
          {date?.toLocaleDateString("en-GB", { weekday: "long" })}{isToday ? ` · ${COPY.today}` : ""}
        </p>
        <h3 className="font-[family-name:var(--font-brand)] text-lg font-semibold tracking-tight text-wt-text">
          {date?.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}
        </h3>
        {summary.complete ? (
          <p className="wt-fade-up mt-0.5 flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            <Check className="size-4" aria-hidden /> {COPY.complete}
          </p>
        ) : <p className="mt-0.5 text-sm text-wt-text-muted">{statusLine(usualHours, summary.loggedHours)}</p>}
        <Button variant="brand" size="sm" type="button" disabled={addDisabled} onClick={onAdd} className="mt-2.5">
          <Plus className="size-4" aria-hidden /> {COPY.add}
        </Button>
      </div>
    </div>
  );
}
