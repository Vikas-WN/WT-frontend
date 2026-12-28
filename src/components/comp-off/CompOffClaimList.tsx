"use client";

import { RequestStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { Button } from "@/components/ui/button";
import { COMP_OFF_EARN_COPY as COPY } from "@/constants/compOffEarn";
import type { CompOffEarn } from "@/hooks/comp-off/useCompOffEarn";
import { useListGlide } from "@/hooks/requests/useListGlide";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { isPendingRequestStatus, pickRowField, requestEarnManagerStatus, requestRowId, requestRowStatus } from "@/utils/compOff";
import { type CompOffRow, workedDateOf } from "@/utils/compOffEarn";
import { requestFinalStatus } from "@/utils/userRequest";

/** A claim earns one day. */
const DAYS_PER_CLAIM = 1;

function projectName(row: CompOffRow, projects: CompOffEarn["projects"]): string {
  const code = String(pickRowField(row, "project_code", "projectCode") ?? "").trim();
  const name = String(pickRowField(row, "project_name", "projectName") ?? "").trim();
  if (name && name !== code) return name;
  return projects.find((project) => project.code.toLowerCase() === code.toLowerCase())?.label ?? (code || "—");
}

function ClaimActions({ row, day, earn }: { row: CompOffRow; day: string; earn: CompOffEarn }) {
  const id = requestRowId(row);
  const open = Boolean(id) && isPendingRequestStatus(requestFinalStatus(row)) && isPendingRequestStatus(requestEarnManagerStatus(row));
  if (!open) return null;
  return (
    <div className="flex gap-1.5 md:justify-end">
      <Button type="button" variant="outline" size="sm" disabled={earn.busy} aria-label={COPY.named(COPY.edit, day)} onClick={() => earn.edit(row)}>{COPY.edit}</Button>
      <Button type="button" variant="outline" size="sm" className="text-wt-danger" disabled={earn.busy} aria-label={COPY.named(COPY.withdraw, day)} onClick={() => earn.withdraw(id)}>{COPY.withdraw}</Button>
    </div>
  );
}

/** A table from tablet width, records on a phone. */
export function CompOffClaimList({ rows, earn }: { rows: CompOffRow[]; earn: CompOffEarn }) {
  const tableRef = useListGlide<HTMLTableSectionElement>(rows.map(requestRowId).join());
  const items = rows.map((row, index) => {
    const id = requestRowId(row);
    return {
      row,
      key: id || String(index),
      day: formatApiDateDisplay(workedDateOf(row)) || "—",
      project: projectName(row, earn.projects),
      attrs: { "data-leave-request-id": id || undefined, "data-fresh": earn.freshIds.includes(id) || undefined },
    };
  });
  return (
    <>
      <div className="overflow-x-auto max-md:hidden">
        <WtTable>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>{COPY.worked}</TableHead>
              <TableHead>{COPY.project}</TableHead>
              <TableHead className="text-right">{COPY.days}</TableHead>
              <TableHead>{COPY.status}</TableHead>
              <TableHead className="text-right">{COPY.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody ref={tableRef}>
            {items.map(({ row, key, day, project, attrs }) => (
              <TableRow key={key} {...attrs} className="wt-request-row">
                <TableCell className="font-medium text-wt-text tabular-nums">{day}</TableCell>
                <TableCell className="whitespace-normal">{project}</TableCell>
                <TableCell className="text-right tabular-nums">{DAYS_PER_CLAIM}</TableCell>
                <TableCell><RequestStatusBadge status={requestRowStatus(row)} /></TableCell>
                <TableCell className="text-right"><ClaimActions row={row} day={day} earn={earn} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </WtTable>
      </div>
      <ul className="wt-record-list md:hidden">
        {items.map(({ row, key, day, project, attrs }) => (
          <li key={key} {...attrs} className="wt-record-card wt-request-row space-y-2">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0"><p className="text-sm font-medium text-wt-text tabular-nums">{day}</p><p className="text-sm text-wt-text-muted">{project}</p></div>
              <RequestStatusBadge status={requestRowStatus(row)} />
            </div>
            <ClaimActions row={row} day={day} earn={earn} />
          </li>
        ))}
      </ul>
    </>
  );
}
