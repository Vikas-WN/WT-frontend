"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { Pencil } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { TableCell, TableCheckbox, TableRow } from "@/components/dashboard/ui/wtTable";
import { TABLE_ROW_SELECTED_CLASS } from "@/components/dashboard/ui/uiLayout";
import { EmployeeStatusBadge } from "@/components/employee-directory/EmployeeStatusBadge";
import { Button } from "@/components/ui/button";
import { EDIT_LAST_WORKING_DAY_COPY as EDIT, OFFBOARDING_COPY as COPY } from "@/constants/offboarding";
import type { ExitSurveyReminders } from "@/hooks/offboarding/useExitSurveyReminders";
import type { HrOffboardListItem } from "@/types/offboard";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { exitSurveySubmissionDetailHref, isResendableOffboardListRow, mergeEmpIdSelection } from "@/utils/exitSurveyFollowUp";
import { calculateNoticePeriodDays, formatExitTypeLabel, isLwdOnlyOffboarding } from "@/utils/offboardingFormState";

/** Interns and consultants leave on a last working day only. */
export const leavesOnLastDayOnly = (row: HrOffboardListItem) => isLwdOnlyOffboarding({ userType: row.user_type, exitType: row.exit_type });

function noticeDays(row: HrOffboardListItem) {
  if (leavesOnLastDayOnly(row)) return "—";
  const days = Number(row.notice_period_days) > 0 ? Number(row.notice_period_days) : calculateNoticePeriodDays(row.resignation_date, row.last_working_day);
  return days == null ? "—" : `${days} days`;
}

export function OffboardedRow({ row, reminders, disabled, onEditLastDay }: { row: HrOffboardListItem; reminders: ExitSurveyReminders; disabled: boolean; onEditLastDay: () => void }) {
  const router = useRouter();
  const { selected, setSelected, sendingTo, busy, send } = reminders;
  const empId = row.emp_id.trim();
  const name = row.employee_name || empId;
  const canResend = isResendableOffboardListRow(row);
  const isSelected = selected.includes(empId);
  const answersHref = exitSurveySubmissionDetailHref(row);

  const survey = () => {
    if (canResend) return <Button size="xs" variant="outline" disabled={disabled || busy} aria-label={`${COPY.resend} to ${name}`} onClick={() => void send(empId, row.email)}>{sendingTo === empId ? COPY.sending : COPY.resend}</Button>;
    const submitted = row.exit_survey_submitted === true || row.submission_status === "SUBMITTED";
    if (!submitted) return "—";
    return answersHref ? <Link href={answersHref} className="font-medium text-wt-brand hover:underline">{COPY.view}</Link> : COPY.submitted;
  };

  return (
    // A click on the row is a shortcut for the mouse; the name is the real link.
    <TableRow
      className={[isSelected ? TABLE_ROW_SELECTED_CLASS : "", answersHref ? "cursor-pointer" : ""].join(" ")}
      onClick={(event) => {
        if (answersHref && !(event.target as HTMLElement).closest("button, a, input, label, [data-no-row-nav]")) router.push(answersHref);
      }}
    >
      <TableCell data-no-row-nav>
        {canResend ? <TableCheckbox checked={isSelected} disabled={disabled || busy} aria-label={`Select ${name}`} onCheckedChange={(checked) => setSelected((prev) => (checked ? mergeEmpIdSelection(prev, [empId]) : prev.filter((id) => id !== empId)))} /> : null}
      </TableCell>
      <TableCell>
        <WithFace name={name} who={personKey({ email: row.email, empId })}>{answersHref ? <Link href={answersHref} className="font-medium text-wt-text hover:text-wt-brand hover:underline">{name}</Link> : <span className="font-medium">{name}</span>}
        <span className="block text-xs text-wt-text-muted">{[row.designation, row.department].filter(Boolean).join(" · ") || "—"}</span></WithFace>
        {/* On a phone the date column is off to the side, so the date is repeated here. */}
        <span className="block text-xs tabular-nums text-wt-text-muted sm:hidden">{COPY.lastDay} {formatApiDateDisplay(row.last_working_day) || "—"}</span>
      </TableCell>
      <TableCell><EmployeeStatusBadge status={row.status} /></TableCell>
      <TableCell>{formatExitTypeLabel(row.exit_type)}</TableCell>
      <TableCell className="tabular-nums">{leavesOnLastDayOnly(row) ? "—" : formatApiDateDisplay(row.resignation_date) || "—"}</TableCell>
      <TableCell className="tabular-nums" data-no-row-nav>
        <span className="inline-flex items-center gap-1">
          {formatApiDateDisplay(row.last_working_day) || "—"}
          <Button type="button" variant="ghost" size="icon-xs" disabled={disabled} title={EDIT.action} aria-label={EDIT.actionAriaLabel(name)} onClick={onEditLastDay}><Pencil aria-hidden /></Button>
        </span>
      </TableCell>
      <TableCell className="tabular-nums">{noticeDays(row)}</TableCell>
      <TableCell>{row.band_name ?? "—"}</TableCell>
      <TableCell>{row.is_regretted ? "Yes" : "No"}</TableCell>
      <TableCell data-no-row-nav>{survey()}</TableCell>
    </TableRow>
  );
}
