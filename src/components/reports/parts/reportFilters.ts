import { FILTER_ALL } from "@/constants/reports";

/** Select options from the values that occur in a report, after the "all" choice. */
export function filterOptions(allLabel: string, values: readonly string[]) {
  const unique = [...new Set(values.filter((value) => value && value !== "—"))].sort((a, b) => a.localeCompare(b));
  return [{ value: FILTER_ALL, label: allLabel }, ...unique.map((value) => ({ value, label: value }))];
}

export const matchesChoice = (choice: string, value: string | null) => choice === FILTER_ALL || choice === value;

/** Every word typed has to occur somewhere in the given texts. */
export function matchesWords(query: string, texts: readonly (string | null)[]): boolean {
  const haystack = texts.filter(Boolean).join(" ").toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => haystack.includes(word));
}
