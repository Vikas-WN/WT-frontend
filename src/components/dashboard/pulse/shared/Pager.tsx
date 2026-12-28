"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { useClientPagination } from "@/hooks/useClientPagination";
import { cn } from "@/lib/utils";

/** Client-side paging for a Pulse list (resets to page 1 when `resetKeys` change). */
export function usePaged<T>(items: readonly T[], pageSize = 10, resetKeys: readonly unknown[] = []) {
  return useClientPagination(items, { pageSize, pageSizeOptions: [pageSize], resetKeys });
}

/** A compact pager for side lists and cards: "11–20 of 56" with previous / next. Hidden when one page is enough. */
export function Pager({
  page,
  totalPages,
  totalItems,
  rangeStart,
  rangeEnd,
  setPage,
  className,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  rangeStart: number;
  rangeEnd: number;
  setPage: (page: number) => void;
  className?: string;
}) {
  if (totalPages <= 1) return null;
  const button =
    "inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-wt-border text-wt-text-muted transition-colors hover:bg-wt-surface-2 hover:text-wt-text disabled:pointer-events-none disabled:opacity-40";
  return (
    <div className={cn("flex items-center justify-between gap-2 text-xs text-wt-text-muted", className)} aria-label="Pages">
      <span className="tabular-nums">
        {rangeStart}–{rangeEnd} of {totalItems}
      </span>
      <span className="flex items-center gap-1">
        <button type="button" className={button} onClick={() => setPage(page - 1)} disabled={page <= 0} aria-label="Previous page">
          <ChevronLeft className="size-3.5" />
        </button>
        <span className="min-w-12 text-center tabular-nums">
          {page + 1} / {totalPages}
        </span>
        <button type="button" className={button} onClick={() => setPage(page + 1)} disabled={page >= totalPages - 1} aria-label="Next page">
          <ChevronRight className="size-3.5" />
        </button>
      </span>
    </div>
  );
}
