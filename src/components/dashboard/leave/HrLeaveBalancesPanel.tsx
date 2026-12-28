"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { useState } from "react";
import { EditLeaveBalanceDialog } from "@/components/dashboard/leave/EditLeaveBalanceDialog";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { Button } from "@/components/ui/button";
import { LEAVE_BALANCES_COPY as COPY } from "@/constants/leaveBalances";
import { useAuth } from "@/context/AuthContext";
import { useHrLeaveBalancesList, validateLeaveBalanceYear } from "@/hooks/leave/useHrLeaveBalancesList";
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/hooks/useClientPagination";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import type { LeaveBalancesListItem } from "@/services/hrms.service";

const FIRST_YEAR = 2000;
const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: CURRENT_YEAR - FIRST_YEAR + 1 }, (_, i) => String(CURRENT_YEAR - i)).map((year) => ({ value: year, label: year }));

function isValidYear(year: string): boolean {
  try {
    validateLeaveBalanceYear(year);
    return true;
  } catch {
    return false;
  }
}

function BalanceTable({ rows, onEdit }: { rows: LeaveBalancesListItem[]; onEdit?: (row: LeaveBalancesListItem) => void }) {
  return (
    <div className="overflow-x-auto">
      <WtTable>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>{COPY.employee}</TableHead>
            {[COPY.primary, COPY.secondary, COPY.total, COPY.compOff].map((label) => <TableHead key={label} className="text-right">{label}</TableHead>)}
            {onEdit ? <TableHead className="text-right">{COPY.actions}</TableHead> : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, index) => {
            const name = row.employee_name || row.emp_id;
            return (
              <TableRow key={`${row.emp_id}-${index}`}>
                <TableCell className="max-w-64 truncate font-medium text-wt-text" title={name}><WithFace name={name} who={personKey({ empId: row.emp_id })}><span className="block truncate">{name}</span></WithFace></TableCell>
                <TableCell className="text-right tabular-nums">{row.leave?.primary ?? "—"}</TableCell>
                <TableCell className="text-right tabular-nums">{row.leave?.secondary ?? "—"}</TableCell>
                <TableCell className="text-right font-medium text-wt-text tabular-nums">{row.leave?.total ?? "—"}</TableCell>
                <TableCell className="text-right tabular-nums">{row.comp_off_balance ?? "—"}</TableCell>
                {onEdit ? (
                  <TableCell className="text-right">
                    <Button type="button" variant="outline" size="sm" aria-label={COPY.editFor(name)} onClick={() => onEdit(row)}>{COPY.edit}</Button>
                  </TableCell>
                ) : null}
              </TableRow>
            );
          })}
        </TableBody>
      </WtTable>
    </div>
  );
}

/** Everyone's leave balance for a year; HR and admins can correct one. */
export function HrLeaveBalancesPanel() {
  // UI state: the year, search and page asked for, and the person being edited.
  const [year, setYear] = useState(String(CURRENT_YEAR));
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [editing, setEditing] = useState<LeaveBalancesListItem | null>(null);
  const appliedSearch = useSearchTerm(search);
  const { user } = useAuth();
  const canEdit = Boolean(user?.roles.includes("ROLE_ADMIN") || user?.roles.includes("ROLE_HR"));

  const balances = useHrLeaveBalancesList({ year, page, pageSize, search: appliedSearch, enabled: isValidYear(year) });
  const rows = balances.data?.items ?? [];
  const total = balances.data?.total_elements ?? 0;
  const searching = Boolean(search.trim());

  const changeSearch = (value: string) => { setSearch(value); setPage(0); };
  // A cleared year goes back to this year: the list always needs one.
  const changeYear = (value: string) => { setYear(isValidYear(value) ? value : String(CURRENT_YEAR)); setPage(0); };

  return (
    <section className="wt-list-workspace" aria-label={COPY.list} aria-busy={balances.isFetching}>
      <ListToolbar
        search={<SearchInput id="leave-balance-search" value={search} onChange={changeSearch} placeholder={COPY.search} aria-label={COPY.search} />}
        filters={<ToolbarFilterSelect id="leave-balance-year" label={COPY.year} value={year} onChange={changeYear} options={YEAR_OPTIONS} digitsOnly className="w-28 min-w-28" />}
        count={balances.data ? COPY.count(total) : undefined}
      />
      <p className="border-b border-wt-border px-4 py-2 text-xs text-wt-text-muted">{COPY.hint}</p>
      {balances.isError ? (
        <EmptyState title={COPY.failed} description={COPY.failedHint} action={<Button variant="outline" onClick={() => void balances.refetch()}>{COPY.retry}</Button>} />
      ) : !balances.data ? (
        <div role="status" aria-label={COPY.loading}><TableRowsSkeleton rows={8} columns={canEdit ? 6 : 5} /></div>
      ) : rows.length ? (
        <BalanceTable rows={rows} onEdit={canEdit ? setEditing : undefined} />
      ) : searching ? (
        <EmptyState title={COPY.noMatch} description={COPY.noMatchHint} action={<Button variant="outline" onClick={() => changeSearch("")}>{COPY.clear}</Button>} />
      ) : (
        <EmptyState title={COPY.empty} description={COPY.emptyHint} />
      )}
      {total > 0 && !balances.isError ? (
        <ListPagination
          page={page}
          totalPages={Math.max(1, balances.data?.total_pages ?? 1)}
          totalItems={total}
          rangeStart={page * pageSize + 1}
          rangeEnd={Math.min(total, (page + 1) * pageSize)}
          pageSize={pageSize}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          onPageChange={setPage}
          onPageSizeChange={(size) => { setPageSize(size); setPage(0); }}
        />
      ) : null}
      {canEdit ? (
        <EditLeaveBalanceDialog open={editing != null} employee={editing} year={Number(year)} onClose={() => setEditing(null)} onSaved={async () => { await balances.refetch(); }} />
      ) : null}
    </section>
  );
}
