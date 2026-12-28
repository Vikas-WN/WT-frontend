import { SEARCH_COPY, SEARCH_KIND_LABEL } from "@/constants/developerPortal/copy";
import { cn } from "@/lib/utils";
import type { SearchEntry } from "@/types/developerPortal";

interface PortalSearchResultsProps {
  id: string;
  query: string;
  results: readonly SearchEntry[];
  active: number;
  optionId: (index: number) => string;
  onChoose: (entry: SearchEntry) => void;
  onActive: (index: number) => void;
}

export function PortalSearchResults({ id, query, results, active, optionId, onChoose, onActive }: PortalSearchResultsProps) {
  return (
    <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1 shadow-[var(--wt-shadow-lg)]">
      <ul id={id} role="listbox" aria-label={SEARCH_COPY.results} className="max-h-[min(24rem,60dvh)] overflow-y-auto p-1.5">
        {results.map((entry, index) => (
          <li
            key={entry.id}
            id={optionId(index)}
            role="option"
            aria-selected={index === active}
            onMouseMove={() => onActive(index)}
            // Keeps the focus in the search box, so the list is still open when the click arrives.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onChoose(entry)}
            className={cn("flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5", index === active && "bg-wt-brand-soft")}
          >
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-wt-text">{entry.title}</span>
              <span className="block truncate text-xs text-wt-text-muted">{entry.detail}</span>
            </span>
            <span className="shrink-0 text-xs text-wt-text-muted">{SEARCH_KIND_LABEL[entry.kind]}</span>
          </li>
        ))}
      </ul>
      {results.length === 0 ? <p className="px-4 pb-4 pt-2 text-sm text-wt-text-muted">{SEARCH_COPY.empty(query.trim())}</p> : null}
    </div>
  );
}
