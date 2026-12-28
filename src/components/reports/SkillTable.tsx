"use client";

import { useState } from "react";

import { PersonCell } from "@/components/reports/parts/PersonCell";
import { filterOptions, matchesChoice, matchesWords } from "@/components/reports/parts/reportFilters";
import { ReportTable } from "@/components/reports/parts/ReportTable";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { FILTER_ALL, REPORT_COPY, SKILLS_COPY as COPY } from "@/constants/reports";
import type { ReportColumn } from "@/hooks/reports/useReportTable";
import type { SkillPerson } from "@/types/reports";

const SHOWN = 3;

/** The first few, and how many more there are; the full list is in the title. */
function short(items: readonly string[]) {
  if (!items.length) return <span className="text-wt-text-muted">{REPORT_COPY.none}</span>;
  const more = items.length - SHOWN;
  return <span title={items.join(", ")}>{items.slice(0, SHOWN).join(", ")}{more > 0 ? <span className="text-wt-text-muted"> {COPY.more(more)}</span> : null}</span>;
}

const rated = ({ skill, rating }: SkillPerson["secondary"][number]) => (rating === null ? skill : `${skill} (${rating})`);

const COLUMNS: readonly ReportColumn<SkillPerson>[] = [
  { key: "name", label: COPY.person, value: (row) => row.name, render: (row) => <PersonCell name={row.name} email={row.email} /> },
  { key: "role", label: COPY.role, value: (row) => row.role },
  { key: "department", label: COPY.department, value: (row) => row.department },
  { key: "primary", label: COPY.primary, value: (row) => row.primary.join(", ") || null, render: (row) => short(row.primary) },
  { key: "secondary", label: COPY.secondary, value: (row) => row.secondary.map(rated).join(", ") || null, render: (row) => short(row.secondary.map(rated)) },
  { key: "certifications", label: COPY.certifications, value: (row) => row.certifications.join(", ") || null, render: (row) => short(row.certifications) },
];

const has = (person: SkillPerson, skill: string) => [...person.primary, ...person.secondary.map((item) => item.skill)].some((name) => name.toLowerCase() === skill.toLowerCase());

export function SkillTable({ people, skills, skill, onSkill }: { people: readonly SkillPerson[]; skills: readonly string[]; skill: string; onSkill: (skill: string) => void }) {
  // UI state: the search and department over people who are already loaded.
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState<string>(FILTER_ALL);
  const shown = people.filter(
    (row) =>
      (skill === FILTER_ALL || has(row, skill)) &&
      matchesChoice(department, row.department) &&
      matchesWords(search, [row.name, row.email, row.emp_id, row.role, ...row.primary, ...row.secondary.map((item) => item.skill), ...row.certifications])
  );
  const active = [skill, department].filter((choice) => choice !== FILTER_ALL).length;
  const clear = () => {
    setSearch("");
    setDepartment(FILTER_ALL);
    onSkill(FILTER_ALL);
  };

  return (
    <ReportTable
      label={COPY.people}
      columns={COLUMNS}
      rows={shown}
      rowKey={(row) => row.email}
      sort={{ key: "name", direction: "asc" }}
      empty={{ title: COPY.empty, hint: COPY.emptyHint }}
      onClearFilters={active || search.trim() ? clear : undefined}
      toolbar={
        <ListToolbar
          search={<SearchInput id="skills-search" value={search} onChange={setSearch} placeholder={COPY.search} aria-label={COPY.search} />}
          filters={
            <>
              <ToolbarFilterSelect id="skills-skill" className="w-full sm:w-48 min-w-0" aria-label={COPY.skill} value={skill} onChange={(value) => onSkill(value || FILTER_ALL)} options={filterOptions(COPY.allSkills, skills)} />
              <ToolbarFilterSelect id="skills-department" className="w-full sm:w-48 min-w-0" aria-label={COPY.department} value={department} onChange={(value) => setDepartment(value || FILTER_ALL)} options={filterOptions(COPY.allDepartments, people.map((row) => row.department ?? ""))} />
            </>
          }
          activeFilters={active}
          count={REPORT_COPY.people(shown.length)}
        />
      }
    />
  );
}
