"use client";

import { useState } from "react";

import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { PersonCell } from "@/components/reports/parts/PersonCell";
import { matchesWords } from "@/components/reports/parts/reportFilters";
import { ReportTable } from "@/components/reports/parts/ReportTable";
import { LOP_COPY as COPY, REPORT_COPY } from "@/constants/reports";
import type { ReportColumn } from "@/hooks/reports/useReportTable";
import type { LopReportData } from "@/services/hrms.service";

type LopRow = LopReportData["rows"][number];

const COLUMNS: readonly ReportColumn<LopRow>[] = [
  { key: "name", label: COPY.person, value: (row) => row.name, render: (row) => <PersonCell name={row.name} email={row.email} /> },
  { key: "emp_id", label: COPY.empId, value: (row) => row.emp_id },
  { key: "type", label: COPY.type, value: (row) => row.employee_type },
  { key: "band", label: COPY.band, value: (row) => row.band },
  { key: "primary", label: COPY.primary, numeric: true, value: (row) => row.primary_balance },
  { key: "secondary", label: COPY.secondary, numeric: true, value: (row) => row.secondary_balance },
  { key: "lop", label: COPY.lopDays, numeric: true, value: (row) => row.lop_days, render: (row) => <strong className="font-semibold">{row.lop_days}</strong> },
];

export function LopTable({ rows, period }: { rows: readonly LopRow[]; period: string }) {
  // UI state: narrows the rows that are already loaded.
  const [search, setSearch] = useState("");
  const shown = rows.filter((row) => matchesWords(search, [row.name, row.email, row.emp_id]));
  return (
    <ReportTable
      label={COPY.people}
      columns={COLUMNS}
      rows={shown}
      rowKey={(row) => row.email}
      sort={{ key: "lop", direction: "desc" }}
      empty={{ title: COPY.empty(period), hint: COPY.emptyHint }}
      onClearFilters={search.trim() ? () => setSearch("") : undefined}
      toolbar={rows.length ? <ListToolbar search={<SearchInput id="lop-search" value={search} onChange={setSearch} placeholder={COPY.search} aria-label={COPY.search} />} count={REPORT_COPY.people(shown.length)} /> : undefined}
    />
  );
}
