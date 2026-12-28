"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { LeaveAccess } from "@/hooks/leave/useLeaveAccess";
import type { RunLeaveAction } from "@/hooks/leave/useLeaveAction";
import type { LeaveDeepLink } from "@/hooks/leave/useLeaveDeepLink";
import type { LeaveTab } from "@/hooks/leave/useLeaveTabs";
import { type TeamDecisions, useTeamLeaveDecisions } from "@/hooks/leave/useTeamLeaveDecisions";
import { loadTeamLeaveRequests, type LeaveRow, type TeamLeaveFilters, type TeamLeaveList, type TeamScope } from "@/services/teamLeaveRequests.service";
import { normalizeUserRequestType } from "@/utils/actionToast";
import { leaveRequestMatchesSearch } from "@/utils/leaveRequestSearch";
import { applyListSort, LEAVE_REQUEST_SORT_OPTIONS } from "@/utils/listSort";
import { arrangeTeamRequests, type TeamStatusFilter } from "@/utils/teamLeaveRow";
import { applyLeaveTeamRequestDecisions } from "@/utils/userRequest";

const NO_FILTERS: TeamLeaveFilters = { fromDate: "", toDate: "", requestType: "ALL" };
/** The dates are typed one after the other; wait for both before asking the server. */
const FILTER_DELAY_MS = 400;

type Params = {
  tab: LeaveTab;
  link: LeaveDeepLink;
  access: LeaveAccess;
  runAction: RunLeaveAction;
  invalidateBalance: () => void;
};

/** The requests this person decides on: loading, filters, search, sorting and the decisions. */
export function useTeamLeaveRequests({ tab, link, access, runAction, invalidateBalance }: Params) {
  const { userEmail } = access;
  const scope: TeamScope | null = tab === "team" || tab === "org" ? tab : null;
  // Loaded by hand rather than with TanStack Query: a decision patches the rows in place and must survive a refetch.
  const [rows, setRows] = useState<LeaveRow[]>([]);
  const [truncated, setTruncated] = useState(false);
  const [loading, setLoading] = useState(false);
  /** The scope and filters the rows on screen belong to; empty until the first answer. */
  const [shownKey, setShownKey] = useState("");
  const [failed, setFailed] = useState(false);
  // UI state: what the list is narrowed to. A link that names a type starts with it.
  const [filters, setFilters] = useState<TeamLeaveFilters>(() => ({ ...NO_FILTERS, requestType: link.requestType || "ALL" }));
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TeamStatusFilter>("ALL");
  const [sortId, setSortId] = useState(LEAVE_REQUEST_SORT_OPTIONS[0].id);

  const cache = useRef(new Map<string, TeamLeaveList>());
  const decisions = useRef<TeamDecisions>(new Map());
  /** The list on screen: an answer for another scope or older filters is kept in the cache but not shown. */
  const wanted = useRef("");

  // A new link clears the filters left from an earlier visit; they could hide the very request it points at.
  const [appliedLink, setAppliedLink] = useState(link.key);
  if (link.key !== appliedLink) {
    setAppliedLink(link.key);
    if (link.key) {
      setFilters({ ...NO_FILTERS, requestType: link.requestType || "ALL" });
      setSearch("");
      setStatus("ALL");
    }
  }

  const { fromDate, toDate, requestType } = filters;
  const key = scope ? [scope, fromDate, toDate, requestType].join(":") : "";

  const show = useCallback((list: TeamLeaveList, listKey: string) => {
    setRows(applyLeaveTeamRequestDecisions(list.rows, decisions.current, userEmail));
    setTruncated(list.truncated);
    setFailed(false);
    setShownKey(listKey);
  }, [userEmail]);

  const load = useCallback(async (quiet = false) => {
    if (!scope) return;
    if (!quiet) setLoading(true);
    try {
      const list = await loadTeamLeaveRequests(scope, { fromDate, toDate, requestType }, access);
      cache.current.set(key, list);
      if (wanted.current === key) show(list, key);
    } catch {
      // Behind a decision the rows on screen are already right; only a load the person waits for reports a failure.
      if (!quiet && wanted.current === key) {
        setRows([]);
        setFailed(true);
        setShownKey(key);
      }
    } finally {
      if (wanted.current === key) setLoading(false);
    }
    // `access` is a new object on every render; its answers only change with these.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, key, fromDate, toDate, requestType, show, userEmail, access.hasHrAccess, access.hasManagerAccess, access.hasDmAccess, access.hasAmAccess, access.hasPrimaryLeaveInbox]);

  // Side effect: load the list for this scope and these filters. Changed filters wait a moment, a changed tab does not.
  const shownScope = useRef<TeamScope | null>(null);
  useEffect(() => {
    wanted.current = key;
    if (!scope) return;
    const sameScope = shownScope.current === scope;
    shownScope.current = scope;
    const cached = cache.current.get(key);
    if (cached && !link.hasTarget && !sameScope) {
      show(cached, key);
      setLoading(false);
      return;
    }
    if (!sameScope) {
      setRows([]);
      void load();
      return;
    }
    const timer = setTimeout(() => void load(), FILTER_DELAY_MS);
    return () => clearTimeout(timer);
  }, [scope, key, link.key, link.hasTarget, load, show]);

  const refresh = useCallback(async () => {
    cache.current.clear();
    invalidateBalance();
    await load(true);
  }, [invalidateBalance, load]);

  const review = useTeamLeaveDecisions({ userEmail, setRows, decisions, refresh, runAction });

  const { stampedId } = review;
  const visibleRows = useMemo(() => {
    const selected = requestType.trim().toUpperCase();
    const matched = rows.filter(
      (row) =>
        leaveRequestMatchesSearch(row, search) &&
        // The rendered rows are filtered by type as well as the request: the refetch is delayed, and the table must
        // never show a type the filter excludes meanwhile (BUG_ID_317).
        (selected === "ALL" || normalizeUserRequestType(row.request_type ?? row.requestType) === selected)
    );
    const sorted = applyListSort(matched, sortId, LEAVE_REQUEST_SORT_OPTIONS);
    return arrangeTeamRequests(sorted, { status, waitingFirst: sortId === LEAVE_REQUEST_SORT_OPTIONS[0].id, isMarked: (id) => id === stampedId });
  }, [rows, search, requestType, sortId, status, stampedId]);

  return {
    scope,
    rows: visibleRows,
    loadedCount: rows.length,
    truncated,
    /** True until this scope with these filters has been answered, and while it is asked again. */
    loading: loading || shownKey !== key,
    failed,
    filters,
    setFilters,
    search,
    setSearch,
    status,
    setStatus,
    clearFilters: () => {
      setStatus("ALL");
      setFilters(NO_FILTERS);
      setSearch("");
    },
    sortId,
    setSortId,
    retry: () => void load(),
    /** After an undo or a cancellation: the server's word on that request counts again. */
    forgetDecision: async (requestId: string) => {
      decisions.current.delete(requestId);
      await refresh();
    },
    review,
  };
}

export type TeamLeave = ReturnType<typeof useTeamLeaveRequests>;
