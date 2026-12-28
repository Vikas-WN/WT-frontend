"use client";

import { Search } from "lucide-react";
import { PortalSearchResults } from "@/components/developers/PortalSearchResults";
import { Input } from "@/components/ui/input";
import { SEARCH_COPY } from "@/constants/developerPortal/copy";
import { usePortalSearch } from "@/hooks/developers/usePortalSearch";
import { cn } from "@/lib/utils";

export function PortalSearch({ className }: { className?: string }) {
  const search = usePortalSearch();
  return (
    <div role="search" onBlur={search.onBlur} className={cn("relative w-full", className)}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-wt-text-faint" aria-hidden />
      <Input
        type="search"
        role="combobox"
        autoComplete="off"
        value={search.query}
        placeholder={SEARCH_COPY.placeholder}
        aria-label={SEARCH_COPY.label}
        aria-expanded={search.expanded}
        aria-controls={search.listId}
        aria-autocomplete="list"
        aria-activedescendant={search.activeId}
        onChange={(event) => search.onChange(event.target.value)}
        onFocus={search.onFocus}
        onKeyDown={search.onKeyDown}
        className="h-[var(--wt-control)] w-full rounded-xl bg-wt-surface-1 pl-10"
      />
      <span className="sr-only" role="status">{search.expanded ? SEARCH_COPY.count(search.results.length) : null}</span>
      {search.expanded ? (
        <PortalSearchResults
          id={search.listId}
          query={search.query}
          results={search.results}
          active={search.active}
          optionId={search.optionId}
          onChoose={search.choose}
          onActive={search.setActive}
        />
      ) : null}
    </div>
  );
}
