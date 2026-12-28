"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SortDirection } from "@/utils/listSort";
import { cn } from "@/lib/utils";

const SORT_WORD: Record<SortDirection, string> = { asc: "ascending", desc: "descending" };

/** The matching `aria-sort` for the header cell around the button. */
export function ariaSort(direction: SortDirection | null | undefined): "ascending" | "descending" | "none" {
  return direction === "asc" ? "ascending" : direction === "desc" ? "descending" : "none";
}

export function TableSortHeader({
  label,
  activeDirection = null,
  sortable = false,
  onSort,
  className = "",
}: {
  label: string;
  activeDirection?: SortDirection | null;
  sortable?: boolean;
  onSort?: () => void;
  className?: string;
}) {
  if (!sortable || !onSort) {
    return <span className={cn("text-xs font-medium text-wt-text-muted", className)}>{label}</span>;
  }

  const SortIcon =
    activeDirection === "asc" ? ArrowUp : activeDirection === "desc" ? ArrowDown : ChevronsUpDown;

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={onSort}
      className={cn(
        "-ml-1.5 h-6 gap-1 rounded-sm px-1.5 text-xs font-medium text-wt-text-muted hover:bg-wt-surface-3",
        className
      )}
      aria-label={`Sort by ${label}${activeDirection ? `, now ${SORT_WORD[activeDirection]}` : ""}`}
    >
      <span>{label}</span>
      <SortIcon
        className={cn(
          "size-3.5 shrink-0",
          activeDirection
            ? "text-wt-text"
            : "text-wt-text-faint"
        )}
        aria-hidden
      />
    </Button>
  );
}
