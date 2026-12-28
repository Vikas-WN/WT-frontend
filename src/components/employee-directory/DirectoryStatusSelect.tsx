"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { DropdownSelect } from "@/components/dashboard/ui/DropdownSelect";
import { DatePickerField } from "@/components/dashboard/ui/forms";
import { EmployeeStatusBadge } from "@/components/employee-directory/EmployeeStatusBadge";
import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { hrmsService } from "@/services/hrms.service";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";
import {
  formatEmployeeStatusLabel,
  normalizeEmployeeStatusKey,
  isExitUserStatus,
} from "@/utils/userStatus";
import { exitDateError, exitsOnLastDayOnly } from "@/utils/exitDates";
import { normalizeDirectoryUserType } from "@/utils/userTypeTransition";
import {
  CONSULTANT_EXIT_TYPE,
  defaultLastWorkingDayFromResignation,
  previousWeekdayOrSame,
} from "@/utils/offboardingFormState";

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Active" },
  { value: "INVITED", label: "Invited" },
  { value: "SERVING_NOTICE", label: "Serving notice" },
  { value: "INACTIVE", label: "Inactive" },
];

type ExitTarget = "SERVING_NOTICE" | "INACTIVE";

type ExitDialogState = {
  targetStatus: ExitTarget;
  resignationDate: string;
  lastWorkingDay: string;
};

/**
 * Inline status editor for the directory table. Uses the same DropdownSelect the
 * Role / User Type columns use so the popup renders identically (the earlier
 * hand-rolled base-ui Select popup rendered transparent and mispositioned).
 *
 * Moving onto Serving Notice / Inactive requires Resignation Date (Serving Notice,
 * full-time only) and Last Working Day on file — the API rejects the transition
 * otherwise. This used to just fire the bare status PATCH and surface the
 * resulting 400 as a generic error toast telling HR to go finish it from the
 * full profile; now it collects the dates in a dialog right here, the same way
 * the full profile editor's offboarding section does, and submits through the
 * same offboardEmployee endpoint that actually captures them.
 */
export function DirectoryStatusSelect({
  empId,
  status,
  userType,
  canEdit,
}: {
  empId: string;
  status: string;
  userType?: string;
  canEdit: boolean;
}) {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [optimistic, setOptimistic] = useState<string | null>(null);
  const current = optimistic ?? normalizeEmployeeStatusKey(status) ?? "ACTIVE";

  const [exitDialog, setExitDialog] = useState<ExitDialogState | null>(null);
  const [dialogSaving, setDialogSaving] = useState(false);

  const normalizedUserType = normalizeDirectoryUserType(userType);
  const isConsultantOrIntern = exitsOnLastDayOnly(normalizedUserType);

  async function invalidateAfterStatusChange() {
    await queryClient.invalidateQueries({ queryKey: ["employee-directory", "onboard"] });
    await queryClient.invalidateQueries({ queryKey: ["employee-profile"] });
    await queryClient.invalidateQueries({ queryKey: ["offboarding"] });
  }

  async function applyStatusChange(nextKey: string) {
    setSaving(true);
    try {
      await hrmsService.updateEmployeeProfile(empId, { user_status: nextKey });
      setOptimistic(nextKey);
      await invalidateAfterStatusChange();
      showSuccessToast(`Status changed to ${formatEmployeeStatusLabel(nextKey)}.`);
    } catch (err) {
      setOptimistic(null);
      showErrorToast(toUserFriendlyApiErrorMessage(err, "Could not change the status."));
    } finally {
      setSaving(false);
    }
  }

  async function handleChange(next: string) {
    const nextKey = normalizeEmployeeStatusKey(next);
    if (!nextKey || nextKey === current) return;

    // Moving onto an exit status for the first time needs Resignation Date /
    // Last Working Day captured — collect them here instead of firing the bare
    // PATCH and letting the API's 400 surface as an unhelpful error toast.
    if (isExitUserStatus(nextKey) && !isExitUserStatus(current)) {
      setExitDialog({ targetStatus: nextKey as ExitTarget, resignationDate: "", lastWorkingDay: "" });
      return;
    }

    await applyStatusChange(nextKey);
  }

  async function confirmExitDialog() {
    if (!exitDialog) return;
    const { targetStatus, resignationDate, lastWorkingDay } = exitDialog;
    const targetLabel = targetStatus === "SERVING_NOTICE" ? "Serving Notice Period" : "Inactive";
    const dateError = exitDateError(resignationDate, lastWorkingDay, normalizedUserType, targetLabel);
    if (dateError) {
      showErrorToast(dateError);
      return;
    }

    setDialogSaving(true);
    try {
      const offboardPayload = isConsultantOrIntern
        ? {
            last_working_day: lastWorkingDay.trim(),
            exit_type: normalizedUserType === "CONSULTANT" ? CONSULTANT_EXIT_TYPE : ("VOLUNTARY" as const),
          }
        : {
            resignation_date: resignationDate.trim(),
            last_working_day: lastWorkingDay.trim(),
            exit_type: "VOLUNTARY" as const,
          };
      await hrmsService.offboardEmployee(empId, offboardPayload);
      setOptimistic(targetStatus);
      await invalidateAfterStatusChange();
      showSuccessToast(`Status changed to ${formatEmployeeStatusLabel(targetStatus)}.`);
      setExitDialog(null);
    } catch (err) {
      showErrorToast(toUserFriendlyApiErrorMessage(err, "Could not change the status."));
    } finally {
      setDialogSaving(false);
    }
  }

  if (!canEdit || !empId || empId === "—") {
    return <EmployeeStatusBadge status={status} />;
  }

  return (
    <>
      <div
        className="w-full max-w-full min-w-0"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <DropdownSelect
          key={`${empId}-${current}`}
          value={current}
          onChange={(next) => void handleChange(String(next))}
          options={STATUS_OPTIONS}
          disabled={saving}
          aria-label="Employee status"
          variant="table-inline"
          className="w-full min-w-0"
          align="end"
          contentClassName="min-w-[min(12rem,calc(100vw-1rem))] w-max max-w-[min(var(--available-width,100vw),calc(100vw-1rem))]"
          clearSelectionOnEmptyInput={false}
        />
      </div>

      {exitDialog ? (
        <WtFormDialog
          open
          title={exitDialog.targetStatus === "SERVING_NOTICE" ? "Move to serving notice" : "Move to inactive"}
          description={
            isConsultantOrIntern
              ? "Give the last working day to complete this change."
              : "Give the resignation date and the last working day to complete this change."
          }
          onClose={() => {
            if (!dialogSaving) setExitDialog(null);
          }}
          onSubmit={() => void confirmExitDialog()}
          submitLabel="Change status"
          loading={dialogSaving}
          maxWidthClass="max-w-md"
        >
          <div className="flex flex-col gap-4">
              {!isConsultantOrIntern ? (
                <DatePickerField
                  label="Resignation date"
                  required
                  value={exitDialog.resignationDate}
                  onChange={(v) =>
                    setExitDialog((prev) =>
                      prev
                        ? {
                            ...prev,
                            resignationDate: v,
                            lastWorkingDay: v.trim() ? defaultLastWorkingDayFromResignation(v) : "",
                          }
                        : prev
                    )
                  }
                  disabled={dialogSaving}
                />
              ) : null}
              <DatePickerField
                label="Last working day"
                required
                value={exitDialog.lastWorkingDay}
                onChange={(v) =>
                  setExitDialog((prev) =>
                    prev ? { ...prev, lastWorkingDay: previousWeekdayOrSame(v) } : prev
                  )
                }
                disabled={dialogSaving}
              />
            </div>
        </WtFormDialog>
      ) : null}
    </>
  );
}
