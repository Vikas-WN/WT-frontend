"use client";

import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  WtTable,
} from "@/components/dashboard/ui/wtTable";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { formatRoleDisplayValue } from "@/utils/roles";
import { formatAllocatedPercentDisplay } from "@/utils/allocationPercent";
import { RequestStatusBadge, WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { PROFILE_TABLE_CLASS } from "@/components/dashboard/profile/profileTableStyles";
import { RECORD_COPY as COPY } from "@/constants/employeeRecord";
import { parseApiDate } from "@/utils/apiDate";

function displayValue(value: unknown): string {
  const text = String(value ?? "").trim();
  return text && text !== "—" ? text : "—";
}

function readProjectName(row: Record<string, unknown>): string {
  return displayValue(row.project_name ?? row.projectName ?? row.name);
}

function readProjectRole(row: Record<string, unknown>): string {
  return formatRoleDisplayValue(row.role ?? row.designation);
}

function readProjectStartDate(row: Record<string, unknown>): string {
  const raw = row.start_date ?? row.startDate;
  const text = String(raw ?? "").trim();
  if (!text || text === "—") return "—";
  return formatApiDateDisplay(text);
}

function readProjectEndDate(row: Record<string, unknown>): string {
  const raw = row.end_date ?? row.endDate;
  const text = String(raw ?? "").trim();
  if (!text || text === "—") return "—";
  return formatApiDateDisplay(text);
}

function readAllocationPercent(row: Record<string, unknown>): string {
  return formatAllocatedPercentDisplay(row);
}

function readBillingOrStatus(row: Record<string, unknown>): string {
  return displayValue(
    row.billing_status ??
      row.billingStatus ??
      row.project_status ??
      row.projectStatus ??
      row.status
  );
}

/** Determine if allocation is currently active based on start/end dates. */
function getAllocationStatus(row: Record<string, unknown>): "Active" | "Offboarded" | "Upcoming" {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startRaw = String(row.start_date ?? row.startDate ?? "").trim();
  const endRaw = String(row.end_date ?? row.endDate ?? "").trim();

  const start = startRaw && startRaw !== "—" ? parseApiDate(startRaw) : null;
  const end = endRaw && endRaw !== "—" ? parseApiDate(endRaw) : null;

  if (start && start > today) return "Upcoming";
  if (end && end < today) return "Offboarded";
  return "Active";
}

const ALLOCATION_TONE = { Active: "success", Offboarded: "neutral", Upcoming: "info" } as const;

function projectRowKey(row: Record<string, unknown>, index: number): string {
  const code = String(row.project_code ?? row.projectCode ?? "").trim();
  const start = String(row.start_date ?? row.startDate ?? "").trim();
  return [code, start, index].filter(Boolean).join("|");
}

const HEADINGS = ["Project", "Role in project", "Allocation", "Start date", "End date", "Allocation status", "Billing"] as const;

/** Every project of one person, in the Projects tab of their record. */
export function ProfileAssignedProjectsSection({
  rows,
  loading,
  emptyTitle = COPY.noProjects,
  emptyDescription = COPY.noProjectsHint,
}: {
  rows: Array<Record<string, unknown>>;
  loading: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (loading) return <div className="wt-list-workspace"><TableRowsSkeleton rows={3} columns={HEADINGS.length} /></div>;
  if (!rows.length) return <EmptyState title={emptyTitle} description={emptyDescription} />;
  return (
    <div className="wt-list-workspace">
      <div role="region" aria-label={COPY.projects} tabIndex={0} className="overflow-x-auto">
        <WtTable className={PROFILE_TABLE_CLASS}>
          <TableHeader>
            <TableRow>
              {HEADINGS.map((label) => <TableHead key={label} className={label === "Allocation" ? "text-right" : undefined}>{label}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, index) => {
              const billing = readBillingOrStatus(row);
              const status = getAllocationStatus(row);
              return (
                <TableRow key={projectRowKey(row, index)}>
                  <TableCell className="font-medium">{readProjectName(row)}</TableCell>
                  <TableCell>{readProjectRole(row)}</TableCell>
                  <TableCell className="text-right tabular-nums">{readAllocationPercent(row)}</TableCell>
                  <TableCell className="tabular-nums">{readProjectStartDate(row)}</TableCell>
                  <TableCell className="tabular-nums">{readProjectEndDate(row)}</TableCell>
                  <TableCell><WtStatusBadge tone={ALLOCATION_TONE[status]}>{status}</WtStatusBadge></TableCell>
                  <TableCell>{billing === "—" ? "—" : <RequestStatusBadge status={billing} />}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </WtTable>
      </div>
    </div>
  );
}
