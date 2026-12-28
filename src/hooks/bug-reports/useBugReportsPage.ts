"use client";

import { useState } from "react";

import { BUG_REPORT_PAGE_SIZE, BUG_REPORT_TRIAGE_ROLES } from "@/constants/bugReports";
import { useAuth } from "@/context/AuthContext";
import { useAllBugReports, useMyBugReports } from "@/hooks/bug-reports/useBugReports";
import type { BugSeverity, BugStatus } from "@/types/bugReport";

/** HR and Admin see every report, filtered and paged; everyone else their own. `linkedId` comes from a notification's link. */
export function useBugReportsPage(linkedId: number | null) {
  const { user } = useAuth();
  const canTriage = BUG_REPORT_TRIAGE_ROLES.some((role) => (user?.roles ?? []).includes(role));
  // The filters and page of the list, and the report open beside it.
  const [status, setStatus] = useState("");
  const [severity, setSeverity] = useState("");
  const [page, setPage] = useState(0);
  const [openId, setOpenId] = useState<number | null>(linkedId);

  const mine = useMyBugReports();
  const all = useAllBugReports({ status: (status as BugStatus) || undefined, severity: (severity as BugSeverity) || undefined, page }, canTriage);
  const items = (canTriage ? all.data?.items : mine.data) ?? [];
  const total = canTriage ? (all.data?.total ?? 0) : items.length;
  const source = canTriage ? all : mine;

  const filter = (set: (value: string) => void) => (value: string) => {
    set(value);
    setPage(0);
  };

  return {
    canTriage,
    items,
    total,
    loaded: source.data !== undefined,
    isLoading: source.isLoading,
    isError: source.isError && source.data === undefined,
    isFetching: source.isFetching,
    refetch: () => void source.refetch(),
    status,
    setStatus: filter(setStatus),
    severity,
    setSeverity: filter(setSeverity),
    filtered: status !== "" || severity !== "",
    clear: () => {
      setStatus("");
      setSeverity("");
      setPage(0);
    },
    page,
    pages: Math.max(1, Math.ceil(total / BUG_REPORT_PAGE_SIZE)),
    setPage,
    open: items.find((bug) => bug.id === openId) ?? null,
    setOpen: setOpenId,
  };
}
