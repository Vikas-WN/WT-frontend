"use client";

import { useMemo, useState } from "react";

import { PersonCell } from "@/components/reports/parts/PersonCell";
import { filterOptions, matchesChoice, matchesWords } from "@/components/reports/parts/reportFilters";
import { ReportTable } from "@/components/reports/parts/ReportTable";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { BENCH_COPY as COPY, FILTER_ALL, REPORT_COPY } from "@/constants/reports";
import type { ReportColumn } from "@/hooks/reports/useReportTable";
import type { BenchPerson } from "@/types/reports";
import { formatApiDate, formatApiDateDisplay } from "@/utils/apiDate";
import { BENCH_BANDS, benchBandId } from "@/utils/reports/groupReport";

const SKILLS_SHOWN = 3;

function since(days: number): string {
  const day = new Date();
  day.setDate(day.getDate() - days);
  return formatApiDateDisplay(formatApiDate(day));
}

/** Without skills (the list isn't loaded, or this page doesn't need it) the column is left out. */
function columnsFor(skills: ReadonlyMap<string, readonly string[]> | undefined): readonly ReportColumn<BenchPerson>[] {
  const muted = (text: string) => <span className="text-wt-text-muted">{text}</span>;
  const columns: ReportColumn<BenchPerson>[] = [
    { key: "name", label: COPY.person, value: (row) => row.name, render: (row) => <PersonCell name={row.name} email={row.email} /> },
    { key: "department", label: COPY.department, value: (row) => row.department },
    // Sorted by the date itself, so the longest wait comes first when ascending.
    { key: "since", label: COPY.since, value: (row) => (row.days === null ? null : -row.days), render: (row) => (row.days === null ? muted(row.investment ? COPY.onInvestment : COPY.noStart) : since(row.days)) },
    { key: "days", label: COPY.daysLabel, numeric: true, value: (row) => row.days },
  ];
  if (!skills) return columns;
  const listOf = (row: BenchPerson) => skills.get(row.email) ?? [];
  return [
    ...columns,
    {
      key: "skills",
      label: COPY.skills,
      value: (row) => listOf(row).join(", ") || null,
      render: (row) => {
        const all = listOf(row);
        if (!all.length) return muted(COPY.noSkills);
        const more = all.length - SKILLS_SHOWN;
        return <span title={all.join(", ")}>{all.slice(0, SKILLS_SHOWN).join(", ")}{more > 0 ? muted(` ${COPY.moreSkills(more)}`) : null}</span>;
      },
    },
  ];
}

/** Who has no billable project, since when, and what they can do. */
export function BenchTable({ people, skills, label = COPY.title }: { people: readonly BenchPerson[]; skills?: ReadonlyMap<string, readonly string[]>; label?: string }) {
  // UI state: the search and filters over rows that are already loaded.
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState<string>(FILTER_ALL);
  const [length, setLength] = useState<string>(FILTER_ALL);
  const columns = useMemo(() => columnsFor(skills), [skills]);

  const shown = people.filter((row) => matchesChoice(department, row.department) && matchesChoice(length, benchBandId(row.days)) && matchesWords(search, [row.name, row.email, row.emp_id, ...(skills?.get(row.email) ?? [])]));
  const active = [department, length].filter((choice) => choice !== FILTER_ALL).length;
  const clear = () => {
    setSearch("");
    setDepartment(FILTER_ALL);
    setLength(FILTER_ALL);
  };

  return (
    <ReportTable
      label={label}
      columns={columns}
      rows={shown}
      rowKey={(row, i) => row.email || `${row.emp_id}-${i}`}
      sort={{ key: "days", direction: "desc" }}
      empty={{ title: COPY.empty, hint: COPY.emptyHint }}
      onClearFilters={active || search.trim() ? clear : undefined}
      toolbar={
        <ListToolbar
          search={<SearchInput id="bench-search" value={search} onChange={setSearch} placeholder={skills ? COPY.search : COPY.searchPeople} aria-label={skills ? COPY.search : COPY.searchPeople} />}
          filters={
            <>
              <ToolbarFilterSelect id="bench-department" className="w-full sm:w-48 min-w-0" aria-label={COPY.department} value={department} onChange={(value) => setDepartment(value || FILTER_ALL)} options={filterOptions(COPY.allDepartments, people.map((row) => row.department))} />
              <ToolbarFilterSelect id="bench-length" className="w-full sm:w-48 min-w-0" aria-label={COPY.length} value={length} onChange={(value) => setLength(value || FILTER_ALL)} options={[{ value: FILTER_ALL, label: COPY.allLengths }, ...BENCH_BANDS.map(({ id, name }) => ({ value: id, label: name }))]} />
            </>
          }
          activeFilters={active}
          count={REPORT_COPY.people(shown.length)}
        />
      }
    />
  );
}
