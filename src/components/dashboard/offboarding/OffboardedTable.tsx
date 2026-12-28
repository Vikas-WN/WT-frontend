"use client";

import { useState } from "react";

import { EditLastWorkingDayDialog } from "@/components/dashboard/offboarding/EditLastWorkingDayDialog";
import { leavesOnLastDayOnly, OffboardedRow } from "@/components/dashboard/offboarding/OffboardedRow";
import { ReminderResults } from "@/components/dashboard/offboarding/ReminderResults";
import { TableBody, TableCheckbox, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { Button } from "@/components/ui/button";
import { OFFBOARDED_COLUMNS, OFFBOARDING_COPY as COPY } from "@/constants/offboarding";
import { useExitSurveyReminders } from "@/hooks/offboarding/useExitSurveyReminders";
import type { HrOffboardListItem } from "@/types/offboard";
import { mergeEmpIdSelection, resendableOffboardEmpIds } from "@/utils/exitSurveyFollowUp";

/** The people leaving. Give it a `key` of the filters and page: the selection belongs to what is on screen. */
export function OffboardedTable({ rows, loading }: { rows: HrOffboardListItem[]; loading: boolean }) {
  const reminders = useExitSurveyReminders();
  const { selected, setSelected, busy, batch, results } = reminders;
  // The person whose last working day is being changed; the dialog is open while there is one.
  const [editing, setEditing] = useState<HrOffboardListItem | null>(null);
  const onPage = resendableOffboardEmpIds(rows);
  const picked = onPage.filter((id) => selected.includes(id)).length;

  return (
    <>
      {selected.length ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-wt-border px-4 py-2 text-sm">
          <span role="status" className="mr-2 tabular-nums text-wt-text-muted">{selected.length} selected</span>
          <Button size="sm" disabled={loading || busy} onClick={() => void reminders.sendSelected()}>{batch ? COPY.sending : COPY.resend}</Button>
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => setSelected([])}>{COPY.clearSelection}</Button>
        </div>
      ) : null}
      {results.length ? <ReminderResults results={results} onDismiss={reminders.clearResults} /> : null}
      <div role="region" aria-label={COPY.listTitle} tabIndex={0} aria-busy={loading} className="overflow-x-auto">
        <WtTable>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <TableCheckbox
                  checked={onPage.length > 0 && picked === onPage.length}
                  indeterminate={picked > 0 && picked < onPage.length}
                  disabled={!onPage.length || loading || busy}
                  aria-label={COPY.selectAll}
                  onCheckedChange={(checked) => setSelected((prev) => (checked ? mergeEmpIdSelection(prev, onPage) : prev.filter((id) => !onPage.includes(id))))}
                />
              </TableHead>
              {OFFBOARDED_COLUMNS.map((label) => <TableHead key={label}>{label}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => <OffboardedRow key={row.emp_id} row={row} reminders={reminders} disabled={loading} onEditLastDay={() => setEditing(row)} />)}
          </TableBody>
        </WtTable>
      </div>
      {editing ? <EditLastWorkingDayDialog key={editing.emp_id} row={editing} resignationDate={leavesOnLastDayOnly(editing) ? "" : editing.resignation_date} onClose={() => setEditing(null)} /> : null}
    </>
  );
}
