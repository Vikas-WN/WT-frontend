"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { BugSeverityBadge, BugStatusBadge } from "@/components/dashboard/bug-reports/BugBadges";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { BUG_REPORT_COPY as COPY } from "@/constants/bugReports";
import { useCompactViewport } from "@/hooks/useCompactViewport";
import type { BugReport } from "@/types/bugReport";
import { formatApiDateDisplay } from "@/utils/apiDate";

interface BugReportTableProps {
  items: BugReport[];
  /** HR and Admin also see who reported it. */
  showReporter: boolean;
  onOpen: (id: number) => void;
}

const Title = ({ bug }: { bug: BugReport }) => <button type="button" title={bug.title} className="min-h-6 max-w-full truncate text-left font-medium text-wt-text hover:underline">{bug.title}</button>;

/** One line per report; the rest is in the panel. */
export function BugReportTable({ items, showReporter, onOpen }: BugReportTableProps) {
  const compact = useCompactViewport();
  if (compact) {
    return (
      <ul className="wt-flush divide-y divide-wt-border">
        {items.map((bug) => (
          <li key={bug.id} onClick={() => onOpen(bug.id)} className="cursor-pointer px-4 py-3 text-sm">
            <Title bug={bug} />
            <p className="text-xs text-wt-text-muted">{[showReporter ? bug.reporter.name : null, formatApiDateDisplay(bug.created_at)].filter(Boolean).join(" · ")}</p>
            <div className="mt-1.5 flex gap-1.5"><BugStatusBadge status={bug.status} /><BugSeverityBadge severity={bug.severity} /></div>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <div className="wt-flush w-full overflow-x-auto">
      <WtTable>
        <TableHeader>
          <TableRow>
            <TableHead>{COPY.columns.title}</TableHead>
            <TableHead>{COPY.columns.severity}</TableHead>
            <TableHead>{COPY.columns.status}</TableHead>
            {showReporter ? <TableHead>{COPY.columns.reporter}</TableHead> : null}
            <TableHead>{COPY.columns.date}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((bug) => (
            <TableRow key={bug.id} className="cursor-pointer" onClick={() => onOpen(bug.id)}>
              <TableCell className="w-1/2 max-w-0"><Title bug={bug} /><span className="block truncate text-xs text-wt-text-muted">{bug.description}</span></TableCell>
              <TableCell><BugSeverityBadge severity={bug.severity} /></TableCell>
              <TableCell><BugStatusBadge status={bug.status} /></TableCell>
              {showReporter ? <TableCell className="whitespace-nowrap"><WithFace name={bug.reporter.name} who={personKey({ email: bug.reporter.email })} size="xs">{bug.reporter.name}</WithFace></TableCell> : null}
              <TableCell className="whitespace-nowrap tabular-nums text-wt-text-muted">{formatApiDateDisplay(bug.created_at)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </WtTable>
    </div>
  );
}
