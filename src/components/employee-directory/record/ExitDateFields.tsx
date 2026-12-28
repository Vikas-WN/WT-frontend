"use client";

import { DatePickerField } from "@/components/dashboard/ui/forms";
import { RECORD_EDIT_COPY as COPY } from "@/constants/employeeRecord";
import type { EmployeeProfileEditor } from "@/hooks/employee-directory/useEmployeeProfileEditor";
import { defaultLastWorkingDayFromResignation, previousWeekdayOrSame } from "@/utils/offboardingFormState";

/** The dates needed when someone moves to serving notice or inactive. */
export function ExitDateFields({ editor }: { editor: EmployeeProfileEditor }) {
  const { form, patch, saving, isConsultant, isIntern, isExiting } = editor;
  if (!form || !isExiting) return null;
  const lastDayOnly = isConsultant || isIntern;
  return (
    <>
      {lastDayOnly ? null : (
        <DatePickerField
          label="Resignation date"
          required
          value={form.resignation_date}
          onChange={(value) => patch({ resignation_date: value, last_working_day: value.trim() ? defaultLastWorkingDayFromResignation(value) : "" })}
          disabled={saving}
        />
      )}
      <DatePickerField
        label="Last working day"
        required
        value={form.last_working_day}
        onChange={(value) => patch({ last_working_day: previousWeekdayOrSame(value), ...(lastDayOnly ? { resignation_date: "" } : {}) })}
        disabled={saving}
      />
      <p className="text-xs text-wt-text-muted sm:col-span-2">{isConsultant ? COPY.exitConsultant : isIntern ? COPY.exitIntern : COPY.exitFulltime}</p>
    </>
  );
}
