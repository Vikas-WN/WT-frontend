"use client";

import { useMemo, useState } from "react";

import { BarTable } from "@/components/reports/parts/BarTable";
import { PersonCell } from "@/components/reports/parts/PersonCell";
import { filterOptions, matchesChoice, matchesWords } from "@/components/reports/parts/reportFilters";
import { ReportTable } from "@/components/reports/parts/ReportTable";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { FILTER_ALL, REPORT_COPY, WORKFORCE_COPY as COPY } from "@/constants/reports";
import type { ReportColumn } from "@/hooks/reports/useReportTable";
import type { ExperienceRow, HeadcountRow, RoleBillingRow } from "@/types/reports";
import { formatUiStatusLabel } from "@/utils/statusLabel";
import { experienceBands, experienceYears, sumBy } from "@/utils/reports/groupReport";

const EMPTY = { title: COPY.empty };

const HEADCOUNT_COLUMNS: readonly ReportColumn<HeadcountRow>[] = [
  { key: "designation", label: COPY.designation, value: (row) => row.designation },
  { key: "department", label: COPY.department, value: (row) => row.department },
  { key: "type", label: COPY.type, value: (row) => formatUiStatusLabel(row.department_type) },
  { key: "total", label: COPY.people, numeric: true, value: (row) => row.total_headcount },
];

const BILLING_COLUMNS: readonly ReportColumn<RoleBillingRow>[] = [
  { key: "role", label: COPY.role, value: (row) => row.role },
  { key: "type", label: COPY.type, value: (row) => formatUiStatusLabel(row.department_type) },
  { key: "total", label: COPY.total, numeric: true, value: (row) => row.total_count },
  { key: "billed", label: COPY.billed, numeric: true, value: (row) => row.billed_count },
  { key: "billed_percent", label: COPY.billedPercent, numeric: true, value: (row) => row.billed_percent, render: (row) => `${row.billed_percent}%` },
  { key: "unbilled", label: COPY.unbilled, numeric: true, value: (row) => row.unbilled_count, render: (row) => `${row.unbilled_count} (${row.unbilled_percent}%)` },
];

const EXPERIENCE_COLUMNS: readonly ReportColumn<ExperienceRow>[] = [
  { key: "name", label: COPY.person, value: (row) => row.name, render: (row) => <PersonCell name={row.name} email={row.email} /> },
  { key: "emp_id", label: COPY.empId, value: (row) => row.emp_id },
  { key: "department", label: COPY.department, value: (row) => row.department },
  { key: "role", label: COPY.role, value: (row) => row.role },
  { key: "type", label: COPY.type, value: (row) => formatUiStatusLabel(row.department_type) },
  { key: "here", label: COPY.here, numeric: true, value: (row) => experienceYears(row.webknot_experience), render: (row) => row.webknot_experience },
  { key: "total", label: COPY.total, numeric: true, value: (row) => experienceYears(row.total_experience), render: (row) => row.total_experience },
];

/** The search box and department choice that every tab has. */
function useFilters() {
  // UI state: what is typed and which department is chosen; both only narrow rows that are already loaded.
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState<string>(FILTER_ALL);
  const active = search.trim() !== "" || department !== FILTER_ALL;
  const clear = () => {
    setSearch("");
    setDepartment(FILTER_ALL);
  };
  return { search, setSearch, department, setDepartment, onClear: active ? clear : undefined };
}

type Filters = ReturnType<typeof useFilters>;

function Toolbar({ filters, placeholder, departments, count }: { filters: Filters; placeholder: string; departments?: readonly string[]; count: string }) {
  return (
    <ListToolbar
      search={<SearchInput id="workforce-search" value={filters.search} onChange={filters.setSearch} placeholder={placeholder} aria-label={placeholder} />}
      filters={departments ? <ToolbarFilterSelect id="workforce-department" className="w-full sm:w-48 min-w-0" aria-label={COPY.department} value={filters.department} onChange={(value) => filters.setDepartment(value || FILTER_ALL)} options={filterOptions(COPY.allDepartments, departments)} /> : undefined}
      activeFilters={filters.department === FILTER_ALL ? 0 : 1}
      count={count}
    />
  );
}

export function HeadcountTab({ rows }: { rows: readonly HeadcountRow[] }) {
  const filters = useFilters();
  const bars = useMemo(() => sumBy(rows, (row) => row.department, (row) => row.total_headcount), [rows]);
  const shown = rows.filter((row) => matchesChoice(filters.department, row.department) && matchesWords(filters.search, [row.designation, row.department]));
  return (
    <>
      {bars.length ? <BarTable title={COPY.headcountChart} rowHeader={COPY.department} series={[{ label: COPY.people, color: "one" }]} rows={bars.map(({ name, value }) => ({ key: name, label: name, values: [value] }))} /> : null}
      <ReportTable label={COPY.tabHeadcount} columns={HEADCOUNT_COLUMNS} rows={shown} rowKey={(row, i) => `${row.department}-${row.designation}-${row.department_type}-${i}`} sort={{ key: "total", direction: "desc" }} empty={EMPTY} onClearFilters={filters.onClear}
        toolbar={<Toolbar filters={filters} placeholder={COPY.searchDesignation} departments={rows.map((row) => row.department)} count={REPORT_COPY.rows(shown.length)} />} />
    </>
  );
}

export function BillingTab({ rows }: { rows: readonly RoleBillingRow[] }) {
  const filters = useFilters();
  const bars = useMemo(() => [...rows].sort((a, b) => b.total_count - a.total_count), [rows]);
  const shown = rows.filter((row) => matchesWords(filters.search, [row.role, row.department_type]));
  return (
    <>
      {bars.length ? <BarTable title={COPY.billingChart} rowHeader={COPY.role} series={[{ label: COPY.billed, color: "one" }, { label: COPY.unbilled, color: "three" }]} rows={bars.map((row, i) => ({ key: `${row.role}-${row.department_type}-${i}`, label: row.role, values: [row.billed_count, row.unbilled_count] }))} /> : null}
      <ReportTable label={COPY.tabBilling} columns={BILLING_COLUMNS} rows={shown} rowKey={(row, i) => `${row.role}-${row.department_type}-${i}`} sort={{ key: "total", direction: "desc" }} empty={EMPTY} onClearFilters={filters.onClear}
        toolbar={<Toolbar filters={filters} placeholder={COPY.searchRole} count={REPORT_COPY.rows(shown.length)} />} />
    </>
  );
}

export function ExperienceTab({ rows }: { rows: readonly ExperienceRow[] }) {
  const filters = useFilters();
  const bars = useMemo(() => experienceBands(rows.map((row) => row.total_experience)), [rows]);
  const shown = rows.filter((row) => matchesChoice(filters.department, row.department) && matchesWords(filters.search, [row.name, row.email, row.role, row.emp_id]));
  return (
    <>
      {rows.length ? <BarTable title={COPY.experienceChart} rowHeader={COPY.band} series={[{ label: COPY.people, color: "one" }]} rows={bars.map(({ name, value }) => ({ key: name, label: name, values: [value] }))} /> : null}
      <ReportTable label={COPY.tabExperience} columns={EXPERIENCE_COLUMNS} rows={shown} rowKey={(row) => row.email} sort={{ key: "name", direction: "asc" }} empty={EMPTY} onClearFilters={filters.onClear}
        toolbar={<Toolbar filters={filters} placeholder={COPY.searchPerson} departments={rows.map((row) => row.department ?? "")} count={REPORT_COPY.people(shown.length)} />} />
    </>
  );
}
