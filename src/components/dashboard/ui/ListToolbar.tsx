import type { ReactNode } from "react";

import { FilterDisclosure } from "@/components/dashboard/ui/FilterDisclosure";
import { cn } from "@/lib/utils";

/** The bar on top of a list: search first, then filters, then what you can do with the list. */
export function ListToolbar({
  search,
  filters,
  activeFilters = 0,
  count,
  actions,
  className,
}: {
  search?: ReactNode;
  filters?: ReactNode;
  /** How many filters are set; shown on the phone's Filters button. */
  activeFilters?: number;
  /** "48 people": what the list holds right now. */
  count?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("wt-list-toolbar flex flex-wrap items-center gap-2", className)}>
      {search ? <div className="w-full min-w-0 sm:w-64">{search}</div> : null}
      {filters ? (
        <FilterDisclosure activeCount={activeFilters}>
          <div className="flex flex-wrap items-center gap-2">{filters}</div>
        </FilterDisclosure>
      ) : null}
      {count || actions ? (
        <div className="ml-auto flex items-center gap-2 text-sm text-wt-text-muted">
          {count ? <span role="status" className="whitespace-nowrap tabular-nums">{count}</span> : null}
          {actions}
        </div>
      ) : null}
    </div>
  );
}
