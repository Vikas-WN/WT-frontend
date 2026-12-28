"use client";

import { useState } from "react";
import { FieldLabel } from "@/components/dashboard/ui/forms";
import { FORM_CONTROL_CLASS, FORM_FIELD_CLASS } from "@/components/dashboard/ui/uiLayout";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import { TIME_PICKER_COPY } from "@/constants/timePicker";
import type { DayEntryFormState } from "@/hooks/timelog/useDayEntryForm";
import { cn } from "@/lib/utils";
import { parseApiDate } from "@/utils/apiDate";
import { addMinutes, findOverlap, lastEndTime, quickDurations } from "@/utils/timelog/dayTimeline";
import { countedEntries } from "@/utils/timelog/employeeEditability";
import { formatDuration } from "@/utils/timelog/entryTimes";
import type { DragStop } from "@/utils/timelog/timelineDrag";
import { formatTime12, formatTimeRange12, shiftEndWithStart, timeOptions } from "@/utils/timelog/timeInput";
import { toTimelineEntries } from "../timelineEntries";
import type { DayEntryFormProps } from "./DayEntryForm.types";
import { EditableTimeline } from "./EditableTimeline";
import { EntryDatePicker } from "./EntryDatePicker";
import { TimeCombobox } from "./TimeCombobox";

const COPY = ADD_TIME_COPY.form;
const QUICK_CLASS =
  "h-[var(--wt-control-sm)] cursor-pointer rounded-md border border-wt-border-md px-2.5 text-xs font-medium text-wt-text tabular-nums transition-colors hover:border-wt-brand hover:text-wt-brand aria-pressed:border-wt-brand aria-pressed:bg-wt-brand-soft aria-pressed:text-wt-brand";

type Props = Pick<DayEntryFormProps, "entry" | "dayEntries" | "projectOptions" | "maxEntryHours" | "selectedDate" | "onDateChange"> & {
  state: DayEntryFormState;
};

/** Date and times, with the entry drawn on the day as it changes. */
export function EntryWhenSection({ state, entry, dayEntries, projectOptions, maxEntryHours, selectedDate, onDateChange }: Props) {
  const { form, patch, durationHours, overCap } = state;
  const others = countedEntries(dayEntries).filter((other) => other.id !== entry?.id);
  const clash = findOverlap(form.start_time, form.end_time, others);
  const wrong = overCap || clash !== null;
  const carryOn = lastEndTime(others);
  // UI state: what is holding back the entry being dragged, said in words below the timeline.
  const [stop, setStop] = useState<DragStop>(null);
  const setStart = (start_time: string) => patch({ start_time, end_time: shiftEndWithStart(form.start_time, form.end_time, start_time) });

  return (
    <section aria-label={COPY.when} className="space-y-3.5 border-b border-wt-border pb-5">
      <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="col-span-2 sm:col-span-1">
          {state.isNew ? <EntryDatePicker value={selectedDate} onChange={onDateChange} /> : (
            <div className={FORM_FIELD_CLASS}>
              <FieldLabel label={COPY.date} />
              <span className={cn(FORM_CONTROL_CLASS, "truncate")}>
                {parseApiDate(selectedDate)?.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) ?? selectedDate}
              </span>
            </div>
          )}
        </div>
        <div className={FORM_FIELD_CLASS}>
          <FieldLabel label={COPY.from} required />
          <TimeCombobox aria-label={TIME_PICKER_COPY.fromLabel} value={form.start_time} options={timeOptions({ current: form.start_time })} onChange={setStart} />
        </div>
        <div className={FORM_FIELD_CLASS}>
          <FieldLabel label={COPY.to} required />
          <TimeCombobox aria-label={TIME_PICKER_COPY.toLabel} value={form.end_time}
            options={timeOptions({ after: form.start_time || undefined, current: form.end_time })} onChange={(end_time) => patch({ end_time })} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={COPY.lengths}>
        {quickDurations(maxEntryHours).map((hours) => {
          const end = addMinutes(form.start_time, hours * 60);
          return (
            <button key={hours} type="button" disabled={!end} aria-pressed={durationHours === hours}
              onClick={() => { if (end) patch({ end_time: end }); }} className={cn(QUICK_CLASS, "disabled:cursor-not-allowed disabled:opacity-50")}>
              {formatDuration(hours)}
            </button>
          );
        })}
        {carryOn && carryOn !== form.start_time ? (
          <button type="button" onClick={() => setStart(carryOn)} className={cn(QUICK_CLASS, "sm:ml-auto")}>{COPY.continueFrom(formatTime12(carryOn))}</button>
        ) : null}
      </div>

      <EditableTimeline start={form.start_time} end={form.end_time} others={toTimelineEntries(others, projectOptions)}
        maxEntryHours={maxEntryHours} wrong={wrong} onChange={(start_time, end_time) => patch({ start_time, end_time })} onStop={setStop} />

      <div aria-live="polite" className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        {durationHours !== null ? (
          <span className={cn("text-lg font-semibold tabular-nums", wrong ? "text-wt-danger" : "text-wt-text")}>
            {formatDuration(durationHours)}
          </span>
        ) : null}
        <span className={cn("text-sm", wrong ? "font-medium text-wt-danger" : "text-wt-text-muted")}>
          {durationHours === null ? `${entry && !entry.start_time ? COPY.legacyHours(entry.hours) : COPY.needTimes} ` : ""}
          {clash ? `${COPY.overlap(formatTimeRange12(clash.start_time, clash.end_time) ?? "")} ` : ""}
          {overCap || !clash ? COPY.upTo(maxEntryHours) : ""}
          {!wrong && stop ? ` ${COPY.stopped[stop]}` : ""}
          {overCap ? ` ${TIME_PICKER_COPY.overCap}` : ""}
        </span>
      </div>
    </section>
  );
}
