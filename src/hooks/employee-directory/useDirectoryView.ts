"use client";

import { useMemo, useState } from "react";

import { DIRECTORY_FILTER_LABELS, type DirectoryStat } from "@/constants/employeeDirectory";
import { useClientPagination } from "@/hooks/useClientPagination";
import { useOnboardOptions } from "@/hooks/useOnboardOptions";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import type { OnboardListItem } from "@/types/onboard";
import {
  cleanEmployeeName,
  extractSkillNames,
  onboardRowToListRow,
  rowDirectoryKey,
  rowEmpId,
  rowHasSkill,
  rowIsOnline,
} from "@/utils/employeeDirectory";
import { applyListSort, EMPLOYEE_DIRECTORY_SORT_OPTIONS } from "@/utils/listSort";
import {
  directoryUserTypeFilterOptions,
  FALLBACK_ONBOARD_OPTIONS,
  resolveDirectoryUserTypes,
} from "@/utils/onboardFormOptions";
import { isOffboardedUserStatus, normalizeEmployeeStatusKey } from "@/utils/userStatus";

const PAGE_SIZE = 10;
const NO_FILTERS = { department: "", userType: "", primarySkill: "", secondarySkill: "" };

export type DirectoryFilters = typeof NO_FILTERS;
export type DirectoryOption = { value: string; label: string };

export interface DirectoryRow {
  record: Record<string, unknown>;
  empId: string;
  directoryKey: string;
  display: Record<string, string>;
}

const statusOf = (record: Record<string, unknown>) => record.status ?? record.user_status ?? record.userStatus;
const lower = (value: unknown) => String(value ?? "").trim().toLowerCase();
const userTypeKey = (value: unknown) => String(value ?? "").trim().toUpperCase().replace(/[\s_-]+/g, "");

/** One option per name whatever its capitals, sorted, with the "all" choice first. */
function toOptions(all: string, known: Iterable<string>, seen: Iterable<string>): DirectoryOption[] {
  const merged = new Map<string, string>();
  for (const label of known) if (label.trim()) merged.set(label.trim().toLowerCase(), label.trim());
  for (const label of seen) {
    const key = label.trim().toLowerCase();
    if (key && !merged.has(key)) merged.set(key, label.trim());
  }
  return [
    { value: "", label: all },
    ...Array.from(merged.values()).sort((a, b) => a.localeCompare(b)).map((label) => ({ value: label, label })),
  ];
}

const matchesStat = (record: Record<string, unknown>, stat: DirectoryStat) => {
  switch (stat) {
    case "online":
      return rowIsOnline(record);
    case "active":
      return normalizeEmployeeStatusKey(statusOf(record)) === "ACTIVE";
    case "invited":
      return normalizeEmployeeStatusKey(statusOf(record)) === "INVITED";
    default:
      return true;
  }
};

const SEARCHED_FIELDS = [
  "name", "email", "personal_email", "phone_number", "emp_id", "role", "portal_role", "band",
  "user_type", "work_mode", "status", "primary_skills", "secondary_skills",
] as const;

/** Search, filters, order and pages of the people list. The rows themselves come from the server in one piece. */
export function useDirectoryView(rows: readonly OnboardListItem[]) {
  // What the person typed and picked: view state, never sent to the server.
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<DirectoryFilters>(NO_FILTERS);
  const [stat, setStat] = useState<DirectoryStat>("total");
  const [sortId, setSortId] = useState("doj_desc");
  const term = useSearchTerm(search).trim().toLowerCase();
  const options = useOnboardOptions().data;

  const everyone = useMemo<DirectoryRow[]>(
    () =>
      rows
        .map((row) => {
          const record = row as unknown as Record<string, unknown>;
          return { record, empId: rowEmpId(record), directoryKey: rowDirectoryKey(record), display: onboardRowToListRow(row) };
        })
        // Invited people without an employee ID stay in: they are known by their email.
        .filter(({ directoryKey }) => Boolean(directoryKey)),
    [rows]
  );

  const filterOptions = useMemo(() => {
    const skills = (snake: string, camel: string) =>
      everyone.flatMap(({ record }) => extractSkillNames(record[snake] ?? record[camel]));
    const labels = (items?: Array<{ value: string; label: string }>) => (items ?? []).map((item) => item.label || item.value || "");
    const primary = options?.primary_skills ?? [];
    return {
      department: toOptions(DIRECTORY_FILTER_LABELS.department.all, labels(options?.departments), everyone.map(({ record }) => String(record.department ?? ""))),
      userType: directoryUserTypeFilterOptions(options).map((option) => (option.value ? option : { ...option, label: DIRECTORY_FILTER_LABELS.userType.all })),
      primarySkill: toOptions(DIRECTORY_FILTER_LABELS.primarySkill.all, labels(primary), skills("primary_skills", "primarySkills")),
      secondarySkill: toOptions(DIRECTORY_FILTER_LABELS.secondarySkill.all, labels(options?.secondary_skills || primary), skills("secondary_skills", "secondarySkills")),
    } satisfies Record<keyof DirectoryFilters, DirectoryOption[]>;
  }, [everyone, options]);

  const shown = useMemo(() => {
    const matched = everyone.filter(({ record, display }) => {
      if (!matchesStat(record, stat)) return false;
      if (filters.userType && userTypeKey(record.user_type ?? record.userType) !== filters.userType) return false;
      if (filters.department && lower(record.department) !== lower(filters.department)) return false;
      if (filters.primarySkill && !rowHasSkill(record.primary_skills ?? record.primarySkills, filters.primarySkill)) return false;
      if (filters.secondarySkill && !rowHasSkill(record.secondary_skills ?? record.secondarySkills, filters.secondarySkill)) return false;
      if (!term) return true;
      return [...SEARCHED_FIELDS.map((field) => display[field]), cleanEmployeeName(record)].join(" ").toLowerCase().includes(term);
    });
    const sorted = applyListSort(matched, sortId, EMPLOYEE_DIRECTORY_SORT_OPTIONS);
    // People who left always come last, whatever the order.
    const left = (row: DirectoryRow) => isOffboardedUserStatus(statusOf(row.record));
    return [...sorted.filter((row) => !left(row)), ...sorted.filter(left)];
  }, [everyone, stat, filters, term, sortId]);

  const counts = useMemo(() => {
    const count = (id: DirectoryStat) => everyone.filter(({ record }) => matchesStat(record, id)).length;
    return { total: everyone.length, online: count("online"), active: count("active"), invited: count("invited") };
  }, [everyone]);

  const pagination = useClientPagination(shown, {
    pageSize: PAGE_SIZE,
    resetKeys: [term, stat, filters.department, filters.userType, filters.primarySkill, filters.secondarySkill, sortId],
  });

  const activeFilters = Object.values(filters).filter(Boolean).length;

  return {
    search,
    setSearch,
    filters,
    setFilter: (key: keyof DirectoryFilters, value: string) => setFilters((prev) => ({ ...prev, [key]: value })),
    filterOptions,
    activeFilters,
    stat,
    /** Choosing the same figure again shows everyone. */
    toggleStat: (next: DirectoryStat) => setStat((prev) => (prev === next ? "total" : next)),
    isNarrowed: Boolean(search.trim()) || activeFilters > 0 || stat !== "total",
    clear: () => {
      setSearch("");
      setFilters(NO_FILTERS);
      setStat("total");
    },
    sortId,
    setSortId,
    counts,
    shownCount: shown.length,
    pagination,
    userTypeOptions: useMemo(() => resolveDirectoryUserTypes(options ?? FALLBACK_ONBOARD_OPTIONS), [options]),
  };
}
