"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";

import { useHrAction } from "@/hooks/onboarding/useHrAction";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import { showErrorToast } from "@/lib/toast";
import { hrmsService } from "@/services/hrms.service";
import { compareApiDates, formatApiDateDisplay, parseApiDate } from "@/utils/apiDate";
import { toPagedRows } from "@/utils/apiRows";
import {
  defaultInvitedEmployeesDateRange,
  filterInvitedRowsByCreatedAtRange,
  filterInvitedRowsByName,
  formatInvitedEmployeeTableRows,
  isResendableInvitedEmployeeRow,
  lastSevenDaysInvitedEmployeesDateRange,
} from "@/utils/dashboard/invitedEmployees";

type Row = Record<string, unknown>;
type Range = { from: string; to: string };
const NO_ROWS: Row[] = [];

function rangeError({ from, to }: Range): string | null {
  if (!from || !to) return "From date and To date are required.";
  if (!parseApiDate(from)) return "Please enter a valid from date in DD/MM/YYYY format.";
  if (!parseApiDate(to)) return "Please enter a valid to date in DD/MM/YYYY format.";
  return compareApiDates(from, to) > 0 ? "From date must be on or before To date." : null;
}

/** The people HR invited in a period, with the search and the dates above the list. */
export function useInvitedEmployees(enabled: boolean) {
  const runHrAction = useHrAction();
  // The dates being typed, and the dates the list was asked for.
  const [draft, setDraft] = useState<Range>(defaultInvitedEmployeesDateRange);
  const [range, setRange] = useState<Range>(draft);
  // The name being searched for.
  const [search, setSearch] = useState("");
  const term = useSearchTerm(search);

  const query = useQuery({
    queryKey: ["onboarding", "invited", range.from, range.to],
    enabled,
    queryFn: () =>
      runHrAction(async () => {
        const res = await hrmsService.getInvitedUsers({ fromDate: range.from, toDate: range.to, page: "0", size: "200" });
        const payload = ((res as { data?: unknown }).data ?? res) as Row;
        const from = formatApiDateDisplay(String(payload.from_date ?? "").trim());
        const to = formatApiDateDisplay(String(payload.to_date ?? "").trim());
        const rows = filterInvitedRowsByCreatedAtRange(toPagedRows(payload.items ?? payload), range.from, range.to);
        // An older API answers for a fixed period of its own.
        const served = from && to && (from !== range.from || to !== range.to) ? { from, to } : null;
        return { rows: formatInvitedEmployeeTableRows(rows), served };
      }),
  });

  const load = (next: Range) => {
    if (next.from === range.from && next.to === range.to) void query.refetch();
    else setRange(next);
  };
  const trimmed = { from: draft.from.trim(), to: draft.to.trim() };
  const rows = query.data?.rows ?? NO_ROWS;

  return {
    rows: useMemo(() => filterInvitedRowsByName(rows, term), [rows, term]),
    total: rows.length,
    awaiting: useMemo(() => rows.filter(isResendableInvitedEmployeeRow).length, [rows]),
    served: query.data?.served ?? null,
    range,
    draft,
    setDraft: (changes: Partial<Range>) => setDraft((prev) => ({ ...prev, ...changes })),
    apply: () => {
      const error = rangeError(trimmed);
      if (error) showErrorToast(error);
      else load(trimmed);
    },
    showLastWeek: () => {
      const week = lastSevenDaysInvitedEmployeesDateRange();
      setDraft(week);
      load(week);
    },
    /** After a new hire is created: the chosen dates, or the last week if those can't be used. */
    reload: () => {
      const usable = !rangeError(trimmed);
      const next = usable ? trimmed : lastSevenDaysInvitedEmployeesDateRange();
      if (!usable) setDraft(next);
      load(next);
    },
    refetch: () => void query.refetch(),
    search,
    setSearch,
    term,
    loading: query.isLoading,
    refreshing: query.isFetching,
    failed: query.isError,
  };
}

export type InvitedEmployees = ReturnType<typeof useInvitedEmployees>;
