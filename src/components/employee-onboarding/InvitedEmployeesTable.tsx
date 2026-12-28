"use client";

import { Button } from "@/components/ui/button";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableCheckbox,
  WtTable,
} from "@/components/dashboard/ui/wtTable";
import { useMemo, useState } from "react";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { TableSortHeader } from "@/components/dashboard/ui/TableSortHeader";
import { DEFAULT_PAGE_SIZE, useClientPagination } from "@/hooks/useClientPagination";
import {
  activeSortDirectionForColumn,
  applyListSort,
  pickRowField,
  sortOptionsForColumn,
  toggleColumnSort,
  type ListSortOption,
} from "@/utils/listSort";
import {
  invitedEmployeeWorkEmail,
  isResendableInvitedEmployeeRow,
  mergeEmailSelection,
} from "@/utils/dashboard/invitedEmployees";
import {
  formatTableCellValue,
  formatTableColumnHeader,
  prepareTableForDisplay,
  resolveEmployeeNameFromRow,
} from "@/utils/tableDisplay";
import { INVITED_COPY as COPY, selectedCountLabel } from "@/constants/onboarding";
import { useResendInvite } from "@/hooks/onboarding/useResendInvite";
import { TABLE_ROW_SELECTED_CLASS } from "@/components/dashboard/ui/uiLayout";

const DATA_COLUMNS = [
  "emp_id",
  "name",
  "email",
  "personal_email",
  "user_type",
  "department",
  "created_on",
] as const;

const SORT_OPTIONS: ListSortOption<Record<string, unknown>>[] = [
  {
    id: "name_asc",
    label: "Name",
    columnKeys: ["name"],
    direction: "asc",
    getValue: (row) => pickRowField(row, ["name"]),
  },
  {
    id: "name_desc",
    label: "Name",
    columnKeys: ["name"],
    direction: "desc",
    getValue: (row) => pickRowField(row, ["name"]),
  },
  {
    id: "created_on_asc",
    label: "Created on",
    columnKeys: ["created_on"],
    direction: "asc",
    getValue: (row) => pickRowField(row, ["created_on", "created_at", "createdAt"]),
  },
  {
    id: "created_on_desc",
    label: "Created on",
    columnKeys: ["created_on"],
    direction: "desc",
    getValue: (row) => pickRowField(row, ["created_on", "created_at", "createdAt"]),
  },
  {
    id: "email_asc",
    label: "Email",
    columnKeys: ["email"],
    direction: "asc",
    getValue: (row) => pickRowField(row, ["email"]),
  },
  {
    id: "email_desc",
    label: "Email",
    columnKeys: ["email"],
    direction: "desc",
    getValue: (row) => pickRowField(row, ["email"]),
  },
];

/** The invited people, with the invite to send again for those who have not started. */
export function InvitedEmployeesTable({ rows }: { rows: Array<Record<string, unknown>> }) {
  const { sendingTo, batch, busy, resend, resendMany } = useResendInvite();
  // The order of the list, and the people picked for one batch.
  const [sortId, setSortId] = useState(SORT_OPTIONS[0].id);
  const [selected, setSelected] = useState<string[]>([]);

  const display = useMemo(() => prepareTableForDisplay([...DATA_COLUMNS], rows), [rows]);
  const sorted = useMemo(() => applyListSort(display.rows, sortId, SORT_OPTIONS), [display.rows, sortId]);
  const pagination = useClientPagination(sorted, { pageSize: DEFAULT_PAGE_SIZE, resetKeys: [sortId] });

  const onPage = pagination.pageItems.filter(isResendableInvitedEmployeeRow).map(invitedEmployeeWorkEmail);
  const picked = onPage.filter((email) => selected.includes(email)).length;
  const toggle = (emails: string[], checked: boolean) => setSelected((prev) => (checked ? mergeEmailSelection(prev, emails) : prev.filter((email) => !emails.includes(email))));

  return (
    <>
      {selected.length ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-wt-border px-4 py-2 text-sm">
          <span role="status" className="mr-2 tabular-nums text-wt-text-muted">{selectedCountLabel(selected.length)}</span>
          <Button size="sm" disabled={busy} onClick={() => void resendMany(selected).then(() => setSelected([]))}>{batch ? COPY.resending : COPY.resend}</Button>
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => setSelected([])}>{COPY.clearSelection}</Button>
        </div>
      ) : null}
      <div role="region" aria-label={COPY.title} tabIndex={0} className="overflow-x-auto">
        <WtTable className="min-w-max">
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <TableCheckbox checked={onPage.length > 0 && picked === onPage.length} indeterminate={picked > 0 && picked < onPage.length} disabled={!onPage.length || busy} onCheckedChange={(checked) => toggle(onPage, checked)} aria-label={COPY.selectAll} />
              </TableHead>
              {display.columns.map((column) => {
                const sortable = sortOptionsForColumn(column, SORT_OPTIONS).length > 0;
                return (
                  <TableHead key={column}>
                    <TableSortHeader label={formatTableColumnHeader(column)} sortable={sortable} activeDirection={sortable ? activeSortDirectionForColumn(column, sortId, SORT_OPTIONS) : null} onSort={sortable ? () => setSortId(toggleColumnSort(column, sortId, SORT_OPTIONS)) : undefined} />
                  </TableHead>
                );
              })}
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagination.pageItems.map((row, index) => {
              const email = invitedEmployeeWorkEmail(row);
              const canResend = isResendableInvitedEmployeeRow(row);
              const isSelected = Boolean(email) && selected.includes(email);
              const name = resolveEmployeeNameFromRow(row);
              return (
                <TableRow key={String(row.emp_id ?? email ?? index)} className={isSelected ? TABLE_ROW_SELECTED_CLASS : undefined}>
                  <TableCell>
                    {canResend ? <TableCheckbox checked={isSelected} disabled={busy} onCheckedChange={(checked) => toggle([email], checked)} aria-label={`Select ${name}`} /> : null}
                  </TableCell>
                  {display.columns.map((column) => <TableCell key={column} className={column === "name" ? "font-medium" : undefined}>{formatTableCellValue(column, row[column])}</TableCell>)}
                  <TableCell className="text-right">
                    {canResend && !selected.length ? (
                      <Button size="xs" variant="outline" disabled={busy} aria-label={`${COPY.resend} to ${name}`} onClick={() => void resend(email)}>{sendingTo === email ? COPY.resending : COPY.resend}</Button>
                    ) : null}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </WtTable>
      </div>
      <ListPagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        rangeStart={pagination.rangeStart}
        rangeEnd={pagination.rangeEnd}
        pageSize={pagination.pageSize}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />
    </>
  );
}
