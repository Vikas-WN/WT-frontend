"use client";

import { useId, useMemo, useState, type FocusEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { DOCS_ROOT } from "@/constants/developerPortal/documentation";
import type { SearchEntry } from "@/types/developerPortal";
import { searchPortal } from "@/utils/developerPortal/search";

/** The search box with a list of results: arrow keys choose, Enter opens, Escape closes. */
export function usePortalSearch() {
  const router = useRouter();
  const listId = useId();
  // UI state: the text, whether the list is open, and the highlighted result.
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const results = useMemo(() => searchPortal(query), [query]);
  const expanded = open && query.trim().length > 0;

  const choose = (entry: SearchEntry) => {
    setOpen(false);
    setQuery("");
    // The documentation is a set of finished pages outside the app, so the router can't open it.
    if (entry.href.startsWith(DOCS_ROOT)) window.location.assign(entry.href);
    else router.push(entry.href);
  };

  const move = (step: number) => {
    setOpen(true);
    if (results.length) setActive((current) => (current + step + results.length) % results.length);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const chosen = results[active];
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        return move(1);
      case "ArrowUp":
        event.preventDefault();
        return move(-1);
      case "Enter":
        event.preventDefault();
        return expanded && chosen ? choose(chosen) : undefined;
      case "Escape":
        return setOpen(false);
    }
  };

  const onChange = (value: string) => {
    setQuery(value);
    setActive(0);
    setOpen(true);
  };

  /** Closes the list when the focus leaves the whole search, not when it moves to a result. */
  const onBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  };

  const optionId = (index: number) => `${listId}-${index}`;
  return {
    query, results, expanded, active, listId, optionId, choose, setActive, onKeyDown, onChange, onBlur,
    onFocus: () => setOpen(true),
    activeId: expanded && results.length ? optionId(active) : undefined,
  };
}
