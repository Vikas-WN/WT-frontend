"use client";

import { useEffect, useRef, useState } from "react";
import type { LeaveDeepLink } from "@/hooks/leave/useLeaveDeepLink";
import type { useClientPagination } from "@/hooks/useClientPagination";
import type { LeaveRow } from "@/services/teamLeaveRequests.service";
import { resolveUserRequestId } from "@/utils/userRequest";

const textOf = (...values: unknown[]) => String(values.find((value) => value !== undefined && value !== null) ?? "").trim();

/** The request a link points at. A link with only dates is matched against the rows once they are there. */
export function useLeaveHighlight(link: LeaveDeepLink, rows: readonly LeaveRow[]): string {
  // Kept after the address is cleaned up, so the row stays marked.
  const [highlightId, setHighlightId] = useState(link.requestId);
  if (link.requestId && link.requestId !== highlightId) setHighlightId(link.requestId);

  const byDates = !highlightId && link.from && link.to
    ? rows.find(
        (row) =>
          textOf(row.request_from_date, row.requestFromDate, row.from_date, row.fromDate) === link.from &&
          textOf(row.request_to_date, row.requestToDate, row.to_date, row.toDate) === link.to
      )
    : undefined;
  const matchedId = byDates ? resolveUserRequestId(byDates) : "";
  if (matchedId && matchedId !== highlightId) setHighlightId(matchedId);

  // Side effect: bring the marked row into view once it is on the page.
  useEffect(() => {
    if (!highlightId) return;
    const frame = window.requestAnimationFrame(() => {
      const visible = [...document.querySelectorAll<HTMLElement>(`[data-leave-request-id="${CSS.escape(highlightId)}"]`)].find((el) => el.offsetParent !== null);
      visible?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [highlightId, rows]);

  return highlightId;
}

/** Opens the page that holds the marked request. Once per request: Next and Previous must keep working afterwards. */
export function useJumpToHighlight(highlightId: string, rows: LeaveRow[], pagination: ReturnType<typeof useClientPagination<LeaveRow>>) {
  const jumpedTo = useRef("");
  const { pageSize, setPage } = pagination;
  // Side effect: paging, after the rows have loaded.
  useEffect(() => {
    if (!highlightId || jumpedTo.current === highlightId) return;
    const index = rows.findIndex((row) => resolveUserRequestId(row) === highlightId);
    if (index < 0) return;
    jumpedTo.current = highlightId;
    setPage(Math.floor(index / Math.max(pageSize, 1)));
  }, [highlightId, rows, pageSize, setPage]);
}
