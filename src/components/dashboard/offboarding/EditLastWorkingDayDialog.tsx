"use client";

import { useState } from "react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { DatePickerField } from "@/components/dashboard/ui/forms";
import {
  EDIT_LAST_WORKING_DAY_COPY as COPY,
  LAST_WORKING_DAY_EDIT_ISSUE_COPY,
} from "@/constants/offboarding";
import { useEditOffboardLastWorkingDay } from "@/hooks/offboarding/useEditOffboardLastWorkingDay";
import type { HrOffboardListItem } from "@/types/offboard";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { lastWorkingDayEditIssue } from "@/utils/offboardLastWorkingDay";

type EditableRow = Pick<HrOffboardListItem, "emp_id" | "employee_name" | "last_working_day" | "resignation_date">;

/** Render with `key={row.emp_id}` so the draft date resets for each employee opened. */
export function EditLastWorkingDayDialog({
  row,
  resignationDate,
  onClose,
}: {
  row: EditableRow;
  /** Resignation date to validate against; empty for LWD-only exits (interns, consultants). */
  resignationDate: string;
  onClose: () => void;
}) {
  // Draft value of the single input, prefilled with the stored date; not server state.
  const [value, setValue] = useState(() =>
    row.last_working_day.trim() ? formatApiDateDisplay(row.last_working_day) : ""
  );
  const mutation = useEditOffboardLastWorkingDay(onClose);
  const name = row.employee_name || row.emp_id;
  const issue = lastWorkingDayEditIssue(value, row.last_working_day, resignationDate);
  const issueMessage = issue ? LAST_WORKING_DAY_EDIT_ISSUE_COPY[issue] : null;
  const closeUnlessSaving = () => {
    if (!mutation.isPending) onClose();
  };

  return (
    <WtFormDialog
      open
      title={COPY.title}
      description={COPY.description(name, formatApiDateDisplay(row.last_working_day))}
      onClose={closeUnlessSaving}
      onSubmit={() =>
        mutation.mutate({ empId: row.emp_id, employeeName: name, lastWorkingDay: value.trim() })
      }
      submitLabel={COPY.save}
      submittingLabel={COPY.saving}
      submitDisabled={issue !== null}
      loading={mutation.isPending}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-3">
        <DatePickerField
          label={COPY.fieldLabel}
          value={value}
          onChange={setValue}
          min={resignationDate || undefined}
          disabled={mutation.isPending}
          required
          error={issue === "beforeResignation" ? issueMessage : null}
        />
        <p className="text-xs leading-relaxed text-wt-text-muted">{COPY.statusHint}</p>
      </div>
    </WtFormDialog>
  );
}
