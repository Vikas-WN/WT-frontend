"use client";

import { SEARCH_DELAY_MS } from "@/constants/search";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

/**
 * What to search the server for, given what is in the box: trimmed, and settled once typing pauses. Clearing the box takes
 * effect at once, because the full list is usually already cached.
 */
export function useSearchTerm(text: string): string {
  const typed = text.trim();
  const settled = useDebouncedValue(typed, SEARCH_DELAY_MS);
  return typed === "" ? "" : settled;
}
