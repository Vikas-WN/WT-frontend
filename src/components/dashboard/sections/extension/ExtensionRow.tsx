import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { RequestStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { TableCell, TableRow } from "@/components/dashboard/ui/wtTable";
import { Button } from "@/components/ui/button";
import { EXTENSION_COPY as COPY } from "@/constants/allocationExtension";
import type { AllocationExtensionRequestRow } from "@/services/hrms.service";
import { formatApiDateDisplay } from "@/utils/apiDate";

export interface ExtensionRowProps {
  row: AllocationExtensionRequestRow;
  /** Only HR and Admin see who asked, and decide. */
  isReviewer: boolean;
  /** The decision being saved for this row. */
  saving: "APPROVED" | "REJECTED" | null;
  onApprove: () => void;
  onReject: () => void;
}

const isWaiting = (row: AllocationExtensionRequestRow) => String(row.status ?? "PENDING").toUpperCase() === "PENDING";

function Decision({ row, saving, onApprove, onReject }: ExtensionRowProps) {
  if (!isWaiting(row)) return null;
  return (
    <span className="inline-flex gap-1.5">
      <Button type="button" size="sm" variant="outline" disabled={saving !== null} aria-label={COPY.forPerson(COPY.reject, row.employee_name)} onClick={onReject}>{saving === "REJECTED" ? COPY.rejecting : COPY.reject}</Button>
      <Button type="button" size="sm" variant="outline" disabled={saving !== null} aria-label={COPY.forPerson(COPY.approve, row.employee_name)} onClick={onApprove}>{saving === "APPROVED" ? COPY.approving : COPY.approve}</Button>
    </span>
  );
}

export function ExtensionTableRow(props: ExtensionRowProps) {
  const { row, isReviewer } = props;
  return (
    <TableRow>
      <TableCell className="font-medium"><WithFace name={row.employee_name} who={personKey({ email: row.employee_email })}>{row.employee_name || "—"}</WithFace></TableCell>
      <TableCell>{row.project_name || "—"}</TableCell>
      <TableCell className="tabular-nums">{formatApiDateDisplay(row.current_end_date) || "—"}</TableCell>
      <TableCell className="tabular-nums">{formatApiDateDisplay(row.requested_end_date)}</TableCell>
      <TableCell className="min-w-52 whitespace-normal"><span className="line-clamp-2 [overflow-wrap:anywhere]" title={row.reason ?? undefined}>{row.reason?.trim() || "—"}</span></TableCell>
      <TableCell><RequestStatusBadge status={row.status ?? "PENDING"} /></TableCell>
      {isReviewer ? <TableCell>{row.requested_by_name || "—"}</TableCell> : null}
      {isReviewer ? <TableCell className="max-w-none text-right"><Decision {...props} /></TableCell> : null}
    </TableRow>
  );
}

export function ExtensionRecord(props: ExtensionRowProps) {
  const { row, isReviewer } = props;
  const fields = [
    [COPY.project, row.project_name],
    [COPY.currentEnd, formatApiDateDisplay(row.current_end_date)],
    [COPY.requestedEnd, formatApiDateDisplay(row.requested_end_date)],
    ...(isReviewer ? [[COPY.requestedBy, row.requested_by_name]] : []),
    [COPY.reason, row.reason?.trim()],
  ];
  return (
    <li className="wt-record-card">
      <div className="wt-record-title flex items-center justify-between gap-2"><WithFace name={row.employee_name} who={personKey({ email: row.employee_email })}><span className="block truncate">{row.employee_name || "—"}</span></WithFace><RequestStatusBadge status={row.status ?? "PENDING"} /></div>
      <dl className="wt-record-fields">{fields.map(([label, value]) => <div key={label} className="min-w-0"><dt>{label}</dt><dd>{value || "—"}</dd></div>)}</dl>
      {isReviewer && isWaiting(row) ? <div className="mt-3"><Decision {...props} /></div> : null}
    </li>
  );
}
