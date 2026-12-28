"use client";

import { Trash2 } from "lucide-react";
import type { ReactNode } from "react";

import { WT_TABLE_CELL_COMPACT_CLASS } from "@/components/dashboard/ui/tableLayout";
import { TableCell, TableRow } from "@/components/dashboard/ui/wtTable";
import { DirectoryEmployeeNameCell } from "@/components/employee-directory/DirectoryEmployeeNameCell";
import { DirectoryStatusSelect } from "@/components/employee-directory/DirectoryStatusSelect";
import { EmployeePortalRoleSelect } from "@/components/employee-directory/EmployeePortalRoleSelect";
import { EmployeeUserTypeSelect } from "@/components/employee-directory/EmployeeUserTypeSelect";
import { Button } from "@/components/ui/button";
import { DIRECTORY_COLUMNS } from "@/constants/employeeDirectory";
import type { DirectoryRow as Row } from "@/hooks/employee-directory/useDirectoryView";
import type { OnboardOptionItem } from "@/types/onboard-options";
import { cn } from "@/lib/utils";
import { rowIsBirthdayToday, rowIsOnline } from "@/utils/employeeDirectory";

type ColumnKey = (typeof DIRECTORY_COLUMNS)[number]["key"];

/** On a phone the row is a record of labelled fields, without the table's fixed heights and lines. */
const CELL_CLASS = cn(WT_TABLE_CELL_COMPACT_CLASS, "max-sm:h-auto max-sm:border-0 max-sm:p-0 max-sm:first:pl-0 max-sm:last:pr-0");

/** Cells with a control of their own: clicking there (or in the dialog it opens) must not open the record. */
const EDITABLE: ReadonlySet<ColumnKey> = new Set(["portal_role", "user_type", "status"]);

export interface DirectoryRowProps {
  row: Row;
  /** False for the viewer's own row too: nobody changes their own role or status here. */
  canEdit: boolean;
  userTypeOptions: OnboardOptionItem[];
  onOpen: (empId: string) => void;
  onCopy: (value: string, message: string) => void;
  /** Left out when this person can't be deleted by the viewer; null keeps the column's place. */
  onDelete?: (() => void) | null;
  deleting: boolean;
}

export function DirectoryRow({ row, canEdit, userTypeOptions, onOpen, onCopy, onDelete, deleting }: DirectoryRowProps) {
  const { record, empId, display } = row;
  const status = record.status ?? record.user_status ?? record.userStatus ?? display.status;

  const special: Partial<Record<ColumnKey, ReactNode>> = {
    name: (
      <DirectoryEmployeeNameCell
        name={display.name}
        empId={display.emp_id}
        profile={record}
        isOnline={rowIsOnline(record)}
        isBirthday={rowIsBirthdayToday(record)}
        designation={display.role}
        band={display.band}
        department={display.department}
        email={display.email}
        phone={display.phone_number}
        onCopy={onCopy}
      />
    ),
    portal_role: (
      <EmployeePortalRoleSelect
        email={String(record.email ?? display.email ?? "")}
        portalRoles={record.portal_roles ?? record.portalRoles}
        employeeStatus={status}
        canEdit={canEdit}
        compact
      />
    ),
    user_type: (
      <EmployeeUserTypeSelect
        empId={empId}
        userType={record.user_type ?? record.userType}
        bandId={record.band_id ?? record.bandId}
        bandName={record.band ?? record.band_name ?? record.bandName}
        department={record.department}
        canEdit={canEdit}
        options={userTypeOptions}
      />
    ),
    status: (
      <DirectoryStatusSelect
        empId={empId}
        status={String(status ?? "")}
        userType={String(record.user_type ?? record.userType ?? "")}
        canEdit={canEdit}
      />
    ),
  };

  return (
    // A click anywhere on the row is a shortcut for the mouse; the name is the real link.
    <TableRow className="cursor-pointer" onClick={() => onOpen(empId)}>
      {DIRECTORY_COLUMNS.map(({ key, label }) => {
        const content = special[key];
        const editable = canEdit && EDITABLE.has(key);
        return (
          <TableCell key={key} data-label={label} className={cn(CELL_CLASS, !content && "max-w-[15rem]")} title={content ? undefined : display[key]} onClick={editable ? (event) => event.stopPropagation() : undefined}>
            {editable ? <div className="-ml-2.5">{content}</div> : content ?? <span className="block truncate">{display[key] ?? "—"}</span>}
          </TableCell>
        );
      })}
      {onDelete !== undefined ? (
        <TableCell className={cn(CELL_CLASS, "w-11 text-right")} onClick={(event) => event.stopPropagation()}>
          {onDelete ? (
            <Button type="button" variant="ghost" size="icon-xs" disabled={deleting} aria-label={`Delete ${display.name}`} title={`Delete ${display.name}`} onClick={onDelete} className="hover:bg-wt-danger-soft hover:text-wt-danger">
              <Trash2 aria-hidden />
            </Button>
          ) : null}
        </TableCell>
      ) : null}
    </TableRow>
  );
}
