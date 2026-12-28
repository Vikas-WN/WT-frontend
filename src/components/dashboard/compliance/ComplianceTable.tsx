import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import Link from "next/link";

import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { EmployeeStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { COMPLIANCE_COPY as COPY } from "@/constants/compliance";
import type { ComplianceFlagItem } from "@/services/hrms.service";
import { formatApiDateDisplay } from "@/utils/apiDate";

/** Who is missing what. The name opens the person's record. */
export function ComplianceTable({ items, showLastDay }: { items: ComplianceFlagItem[]; showLastDay: boolean }) {
  return (
    <div role="region" aria-label={COPY.stripLabel} tabIndex={0} className="overflow-x-auto">
      <WtTable>
        <TableHeader>
          <TableRow>
            <TableHead>{COPY.person}</TableHead>
            <TableHead>{COPY.missing}</TableHead>
            {showLastDay ? <TableHead>{COPY.lastDay}</TableHead> : null}
            <TableHead>{COPY.status}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map(({ emp_id: empId, name, email, flags, last_working_day: lastDay, status }) => (
            <TableRow key={`${empId ?? email}-${flags.join(",")}`}>
              <TableCell>
                <WithFace name={name} who={personKey({ email, empId })}>{empId ? <Link href={`/dashboard/employee-directory/${encodeURIComponent(empId)}`} className="font-medium text-wt-text hover:text-wt-brand hover:underline">{name}</Link> : <span className="font-medium">{name}</span>}
                <span className="block text-xs text-wt-text-muted">{email}</span></WithFace>
              </TableCell>
              <TableCell className="max-w-md whitespace-normal">{flags.join(", ")}</TableCell>
              {showLastDay ? <TableCell className="tabular-nums">{lastDay ? formatApiDateDisplay(lastDay) : "—"}</TableCell> : null}
              <TableCell><EmployeeStatusBadge status={status} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </WtTable>
    </div>
  );
}
