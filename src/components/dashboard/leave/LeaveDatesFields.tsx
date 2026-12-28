"use client";

import { DateField } from "@/components/dashboard/leave/DateField";
import { CheckboxField } from "@/components/dashboard/leave/CheckboxField";
import { LEAVE_HALF_DAY_COPY as HALF } from "@/constants/leaveHalfDay";
import { LEAVE_PAGE_COPY } from "@/constants/leavePage";
import type { LeaveRequestFormState } from "@/types/leaveRequestForm";

const COPY = LEAVE_PAGE_COPY.form;
const NO_EDGES = { half_day_first: false, half_day_last: false };

type LeaveDatesFieldsProps = {
  values: LeaveRequestFormState;
  onChange: (values: LeaveRequestFormState) => void;
  disabled: boolean;
  /** Only plain leave can be one half day; optional leave can still start or end on one. */
  allowHalfDay: boolean;
  allowHalfEdges: boolean;
};

/** From, to and half days. A half day is one date, so its end always follows its start. */
export function LeaveDatesFields({ values, onChange, disabled, allowHalfDay, allowHalfEdges }: LeaveDatesFieldsProps) {
  const { request_from_date: from, request_to_date: to, is_half_day: halfDay } = values;
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <DateField
          id="leave-from-date" label={COPY.from} required value={from} disabled={disabled}
          onChange={(next) => onChange({ ...values, request_from_date: next, request_to_date: halfDay ? next : to, ...(next === to || halfDay ? NO_EDGES : {}) })}
        />
        <DateField
          id="leave-to-date" label={COPY.to} required value={halfDay ? from : to} disabled={disabled || halfDay}
          // A single day uses the "Half day" box instead, so the first/last flags only live on longer leaves.
          onChange={(next) => { if (!halfDay) onChange({ ...values, request_to_date: next, ...(next === from ? NO_EDGES : {}) }); }}
        />
      </div>
      {allowHalfDay ? (
        <CheckboxField
          id="half-day" label={COPY.halfDay} checked={halfDay} disabled={disabled}
          onChange={(checked) => onChange({ ...values, is_half_day: checked, request_to_date: checked ? from : to, ...(checked ? NO_EDGES : {}) })}
        />
      ) : null}
      {allowHalfEdges && !halfDay && from !== to ? (
        <fieldset aria-describedby="half-edge-hint">
          <legend className="text-sm font-medium text-wt-text">{HALF.group}</legend>
          <div className="mt-1 flex flex-wrap gap-x-6">
            <CheckboxField id="half-day-first" label={HALF.first} checked={Boolean(values.half_day_first)} disabled={disabled} onChange={(checked) => onChange({ ...values, half_day_first: checked })} />
            <CheckboxField id="half-day-last" label={HALF.last} checked={Boolean(values.half_day_last)} disabled={disabled} onChange={(checked) => onChange({ ...values, half_day_last: checked })} />
          </div>
          <p id="half-edge-hint" className="mt-1 text-xs text-wt-text-muted">{HALF.hint}</p>
        </fieldset>
      ) : null}
    </>
  );
}
