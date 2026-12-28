"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useEmployeeManagers } from "@/hooks/leave/useEmployeeManagers";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import type { LeaveManagerOption } from "@/services/hrms.service";
import { resolveEmployeeNamesByEmail } from "@/utils/compOff/resolveEmployeeDisplayNames";
import { filterEligibleLeaveManagers } from "@/utils/leaveManagerEligibility";

const NO_OPTIONS: LeaveManagerOption[] = [];
const NO_NAMES: Record<string, string> = {};
const keyOf = (email: unknown) => String(email ?? "").trim().toLowerCase();

const matches = (option: LeaveManagerOption, query: string) => {
  const needle = query.trim().toLowerCase();
  return !needle || [option.email, option.name, option.employee_id].some((value) => (value ?? "").toLowerCase().includes(needle));
};

type Params = {
  selectedEmails: string[];
  onChange: (emails: string[]) => void;
  excludedEmails?: string[];
  options?: LeaveManagerOption[];
  loading?: boolean;
};

/** The people a request can go to: searching them, their names, and adding or removing one. */
export function useManagerPicker({ selectedEmails, onChange, excludedEmails, options: givenOptions, loading: givenLoading = false }: Params) {
  // UI state: what is typed in the search box.
  const [query, setQuery] = useState("");
  const searchTerm = useSearchTerm(query);
  const managers = useEmployeeManagers(givenOptions ? undefined : searchTerm, !givenOptions);
  const fetched = managers.data ?? NO_OPTIONS;
  const all = useMemo(() => filterEligibleLeaveManagers(givenOptions ?? fetched), [givenOptions, fetched]);

  const selected = useMemo(() => new Set(selectedEmails.map(keyOf).filter(Boolean)), [selectedEmails]);
  const excluded = useMemo(() => new Set((excludedEmails ?? []).map(keyOf).filter(Boolean)), [excludedEmails]);
  const options = all.filter((option) => keyOf(option.email) && !excluded.has(keyOf(option.email)) && matches(option, query));

  // Someone chosen earlier may not be in the list of the current search: their name is looked up.
  const listedNames = new Map(all.filter((option) => option.name?.trim()).map((option) => [keyOf(option.email), option.name!.trim()] as const));
  const unnamed = [...selected].filter((email) => !listedNames.has(email)).sort();
  const names = useQuery({
    queryKey: ["manager-names", unnamed],
    enabled: unnamed.length > 0,
    staleTime: 300_000,
    queryFn: () => resolveEmployeeNamesByEmail(unnamed),
  }).data ?? NO_NAMES;
  const nameOf = (email: string) => listedNames.get(keyOf(email)) || names[keyOf(email)]?.trim() || email.trim();

  const toggle = (email: string) => {
    const key = keyOf(email);
    if (!key || excluded.has(key)) return;
    onChange(selected.has(key) ? [...selected].filter((value) => value !== key) : [...selected, key]);
  };

  return {
    query,
    setQuery,
    options,
    chosen: [...selected].map((email) => ({ email, name: nameOf(email) })),
    isChosen: (email: string) => selected.has(keyOf(email)),
    toggle,
    /** Adds an address that is typed by hand. False when it is not an address. */
    addByHand: (value: string) => {
      const email = keyOf(value);
      if (!email.includes("@")) return false;
      if (!selected.has(email)) toggle(email);
      setQuery("");
      return true;
    },
    loading: givenOptions ? givenLoading : managers.isLoading || (managers.isFetching && !options.length),
    failed: !givenOptions && managers.isError && !all.length,
    retry: () => void managers.refetch(),
  };
}

export type ManagerPickerModel = ReturnType<typeof useManagerPicker>;
