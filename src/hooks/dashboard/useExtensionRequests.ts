"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { ApiError } from "@/api/error";
import { EXTENSION_COPY as COPY, EXTENSION_QUERY_KEYS } from "@/constants/allocationExtension";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import { DEFAULT_PAGE_SIZE } from "@/hooks/useClientPagination";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { hrmsService, type AllocationExtensionRequestStatus } from "@/services/hrms.service";

/** The list of requests: every one for HR and Admin (who can filter by status), otherwise one's own. */
export function useExtensionRequests(isReviewer: boolean, enabled: boolean) {
  const client = useQueryClient();
  // UI state: search, status, and the page of the list.
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<AllocationExtensionRequestStatus | "">("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const term = useSearchTerm(search);

  const query = useQuery({
    queryKey: [...EXTENSION_QUERY_KEYS.requests, isReviewer, page, pageSize, term, status],
    enabled,
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const params = { page, size: pageSize, search: term || undefined };
      const { data } = isReviewer ? await hrmsService.listAllocationExtensionRequests({ ...params, status: status || undefined }) : await hrmsService.listManagerAllocationExtensionStatus(params);
      const rows = data.data ?? [];
      const total = Math.max(data.total_elements ?? 0, rows.length);
      return {
        // A server that sends the whole list at once is paged here.
        rows: rows.length > pageSize ? rows.slice(page * pageSize, (page + 1) * pageSize) : rows,
        total,
        totalPages: Math.max(1, data.total_pages ?? 1, Math.ceil(total / pageSize)),
      };
    },
  });

  const decide = useMutation({
    mutationFn: ({ id, next, message }: { id: number; next: "APPROVED" | "REJECTED"; message?: string }) => hrmsService.updateAllocationExtensionRequestStatus({ requestId: id, status: next, message }),
    onSuccess: (_response, { next }) => showSuccessToast(next === "APPROVED" ? COPY.approved : COPY.rejected),
    onError: (error) => showErrorToast((error instanceof ApiError && error.message) || COPY.decideFailed),
    onSettled: () => client.invalidateQueries({ queryKey: EXTENSION_QUERY_KEYS.requests }),
  });

  /** A changed filter starts again at the first page. */
  const fromStart = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setPage(0);
  };
  const clear = () => {
    setSearch("");
    setStatus("");
    setPage(0);
  };
  return { query, decide, search, setSearch: fromStart(setSearch), status, setStatus: fromStart(setStatus), page, setPage, pageSize, setPageSize: fromStart(setPageSize), filtered: Boolean(search.trim() || status), clear };
}
export type ExtensionRequests = ReturnType<typeof useExtensionRequests>;
