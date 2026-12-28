import Link from "next/link";

import { Tooltip } from "@/components/ui/tooltip";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import { HOME_WEEK_COPY as COPY } from "@/constants/homeInsights";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { HomeDay } from "@/hooks/dashboard/useHomeTime";
import { cn } from "@/lib/utils";
import { formatDuration } from "@/utils/timelog/entryTimes";
import { weekDayNote, type WeekDayNote } from "@/utils/timelog/weekDayNote";

const NOTE = ADD_TIME_COPY.week.note;
const longDay = (date: Date) => date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
const NOTE_CLASS: Partial<Record<WeekDayNote["kind"], string>> = { fix: "font-medium text-wt-danger", missing: "font-medium text-wt-warning", drafts: "font-medium text-wt-warning" };

function noteText(note: WeekDayNote): string {
  switch (note.kind) {
    case "fix": return NOTE.fix(note.count);
    case "holiday": case "leave": return note.name;
    case "drafts": case "missing": case "toGo": return NOTE[note.kind](note.hours);
    default: return NOTE[note.kind];
  }
}

const COLUMN_CLASS = "flex min-w-0 flex-col items-center gap-1 rounded-md px-0.5 py-1.5 text-center";

/** One day: its hours, a column as high as what is logged against a pale one for the usual hours, and what is left to do. */
export function WeekDayColumn({ day, scale }: { day: HomeDay; scale: number }) {
  const submitted = day.approvedHours + day.pendingHours;
  const logged = submitted + day.draftHours;
  const note = weekDayNote(day);
  const text = noteText(note);
  const height = (hours: number) => ({ height: `${(hours / scale) * 100}%` });
  const body = (
    <>
      <span className={cn("text-sm tabular-nums", logged ? "font-semibold text-wt-text" : "text-wt-text-muted")}>{logged ? formatDuration(logged) : "–"}</span>
      <span className="relative h-32 w-6" aria-hidden>
        <span className="absolute inset-x-0 bottom-0 rounded-t bg-wt-surface-3" style={height(day.usualHours)} />
        <span className="absolute inset-0 flex flex-col justify-end gap-0.5">
          {day.draftHours > 0 ? <span className="shrink-0 rounded-t bg-wt-warning-solid" style={height(day.draftHours)} /> : null}
          {submitted > 0 ? <span className={cn("min-h-0 bg-wt-brand", day.draftHours > 0 ? "" : "rounded-t")} style={height(submitted)} /> : null}
        </span>
        <span className="absolute inset-x-[-0.25rem] bottom-0 h-px bg-wt-border-md" />
      </span>
      <span className={cn("text-xs", day.isToday ? "font-semibold text-wt-brand" : "text-wt-text-muted")}>
        <span className="max-sm:hidden">{day.date.toLocaleDateString("en-GB", { weekday: "short" })} </span>
        <span className="sm:hidden">{day.date.toLocaleDateString("en-GB", { weekday: "narrow" })} </span>
        {day.date.getDate()}
      </span>
      <span className={cn("w-full truncate text-xs max-sm:hidden", NOTE_CLASS[note.kind] ?? "text-wt-text-muted")}>{text || "\u00a0"}</span>
    </>
  );
  const name = longDay(day.date);
  if (day.isFuture) return <div className={COLUMN_CLASS} role="group" aria-label={COPY.later(name, text)}>{body}</div>;
  const detail = [submitted ? `${formatDuration(submitted)} ${COPY.submitted.toLowerCase()}` : "", day.draftHours && note.kind !== "drafts" ? NOTE.drafts(day.draftHours) : "", text].filter(Boolean).join(" · ");
  return (
    <Tooltip label={`${name}${detail ? `: ${detail}` : ""}`}>
      <Link href={`${DASHBOARD_ROUTES.timelog}?date=${day.dateKey}`} aria-label={COPY.open(name, logged, text)} className={cn(COLUMN_CLASS, "transition-colors hover:bg-wt-surface-2", day.isToday && "bg-wt-brand-soft hover:bg-wt-brand-soft")}>
        {body}
      </Link>
    </Tooltip>
  );
}
