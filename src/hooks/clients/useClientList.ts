"use client";

import { useState } from "react";

import { useClientsPage } from "@/hooks/clients/useClients";
import { useSearchTerm } from "@/hooks/useSearchTerm";

export type ClientStatusFilter = "all" | "active" | "inactive";

const PAGE_SIZE = 25;

/** The client list: the server searches, filters and pages it. */
export function useClientList(enabled: boolean) {
  // UI state: the search text, the status, and the page.
  const [search, setSearchText] = useState("");
  const [status, setStatusValue] = useState<ClientStatusFilter>("all");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSizeValue] = useState(PAGE_SIZE);
  const term = useSearchTerm(search);
  const query = useClientsPage({ enabled, search: term || undefined, status: status === "all" ? undefined : status, includeProjects: true, page, size: pageSize });
  const total = query.data?.total ?? 0;
  // What narrows the list changed: page 3 of the old list means nothing in the new one.
  const fromStart = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setPage(0);
  };
  const setSearch = fromStart(setSearchText);
  const setStatus = fromStart(setStatusValue);
  return {
    query,
    clients: query.data?.items ?? [],
    summary: query.data?.summary,
    total,
    search,
    setSearch,
    status,
    setStatus,
    filtered: Boolean(term) || status !== "all",
    clear: () => {
      setSearch("");
      setStatus("all");
    },
    pager: {
      page,
      totalPages: Math.max(query.data?.totalPages ?? 1, 1),
      totalItems: total,
      rangeStart: total ? page * pageSize + 1 : 0,
      rangeEnd: Math.min((page + 1) * pageSize, total),
      pageSize,
      onPageChange: setPage,
      onPageSizeChange: fromStart(setPageSizeValue),
      loading: query.isFetching,
    },
  };
}
