"use client";

import { useRouter } from "next/navigation";

import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { ScrollableTable } from "@/components/dashboard/ui/ScrollableTable";
import { WT_TABLE_HEAD_COMPACT_CLASS } from "@/components/dashboard/ui/tableLayout";
import { ariaSort, TableSortHeader } from "@/components/dashboard/ui/TableSortHeader";
import { TableBody, TableHead, TableHeader, TableRow, WT_STICKY_TABLE_HEAD_CLASS, WtTable } from "@/components/dashboard/ui/wtTable";
import { DirectoryRow } from "@/components/employee-directory/DirectoryRow";
import { EmployeeDeleteDialog } from "@/components/employee-directory/EmployeeDeleteDialog";
import { DIRECTORY_COLUMNS, DIRECTORY_COPY as COPY } from "@/constants/employeeDirectory";
import { employeeDirectoryProfilePath } from "@/constants/routes";
import { useAuth } from "@/context/AuthContext";
import { useDeleteEmployee } from "@/hooks/employee-directory/useDeleteEmployee";
import type { useDirectoryView } from "@/hooks/employee-directory/useDirectoryView";
import { cn } from "@/lib/utils";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { activeSortDirectionForColumn, EMPLOYEE_DIRECTORY_SORT_OPTIONS as SORTS, sortOptionsForColumn, toggleColumnSort } from "@/utils/listSort";

async function copyValue(value: string, message: string) {
  const text = value.trim();
  if (!text || text === "—") return;
  try {
    await navigator.clipboard.writeText(text);
    showSuccessToast(message);
  } catch {
    showErrorToast(COPY.copyFailed);
  }
}

export function DirectoryTable({ view, canEdit, canDelete }: { view: ReturnType<typeof useDirectoryView>; canEdit: boolean; canDelete: boolean }) {
  const router = useRouter();
  const { user } = useAuth();
  const deletion = useDeleteEmployee();
  const ownEmail = (user?.email ?? "").trim().toLowerCase();
  const { pagination, sortId, setSortId } = view;

  const open = (empId: string) => {
    if (empId) router.push(employeeDirectoryProfilePath(empId));
    else showErrorToast(COPY.noRecord);
  };

  return (
    <>
      <ScrollableTable scrollChain className="wt-directory-scroll wt-table-quiet" maxHeightClass="max-h-[min(72vh,680px)]">
        <WtTable className="wt-directory-table">
          <TableHeader className={WT_STICKY_TABLE_HEAD_CLASS}>
            <TableRow>
              {DIRECTORY_COLUMNS.map(({ key, label, width }) => {
                const sortable = sortOptionsForColumn(key, SORTS).length > 0;
                const direction = sortable ? activeSortDirectionForColumn(key, sortId, SORTS) : null;
                return (
                  <TableHead key={key} className={cn(WT_TABLE_HEAD_COMPACT_CLASS, width)} aria-sort={sortable ? ariaSort(direction) : undefined}>
                    <TableSortHeader label={label} activeDirection={direction} sortable={sortable} onSort={sortable ? () => setSortId(toggleColumnSort(key, sortId, SORTS)) : undefined} />
                  </TableHead>
                );
              })}
              {canDelete ? <TableHead className={cn(WT_TABLE_HEAD_COMPACT_CLASS, "w-11")}><span className="sr-only">Actions</span></TableHead> : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagination.pageItems.map((row) => {
              const email = String(row.record.email ?? row.display.email ?? "");
              const isSelf = email.trim().toLowerCase() === ownEmail;
              const name = String(row.record.name ?? row.display.name ?? "");
              return (
                <DirectoryRow
                  key={row.directoryKey}
                  row={row}
                  canEdit={canEdit && !isSelf}
                  userTypeOptions={view.userTypeOptions}
                  onOpen={open}
                  onCopy={(value, message) => void copyValue(value, message)}
                  onDelete={!canDelete ? undefined : isSelf || !row.empId ? null : () => deletion.request({ empId: row.empId, name, email })}
                  deleting={deletion.pending}
                />
              );
            })}
          </TableBody>
        </WtTable>
      </ScrollableTable>
      <div className="wt-flush border-t border-wt-border">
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
      </div>
      <EmployeeDeleteDialog
        open={deletion.target !== null}
        employeeName={deletion.target?.name ?? ""}
        employeeEmail={deletion.target?.email ?? ""}
        loading={deletion.pending}
        onCancel={deletion.cancel}
        onConfirm={deletion.confirm}
      />
    </>
  );
}
