/** Small display helpers for chat (kept free of app imports so they are easy to test). */

/** 14:05 in the person's own time zone. */
export function clockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

/** For the conversation list: the time if it was today, otherwise the short date. */
export function listTime(iso: string | null, now: Date): string {
  if (!iso) return "";
  const date = new Date(iso);
  const sameDay = date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
  return sameDay ? clockTime(iso) : date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

/** People whose name matches what was typed after "@": those where a word starts with it come first. */
export function matchPeople<T extends { name: string }>(people: readonly T[], query: string, limit: number): T[] {
  const typed = query.trim().toLowerCase();
  const starts = (name: string) => name.startsWith(typed) || name.includes(` ${typed}`);
  const matches = people.filter((person) => person.name.toLowerCase().includes(typed));
  return [...matches.filter((m) => starts(m.name.toLowerCase())), ...matches.filter((m) => !starts(m.name.toLowerCase()))].slice(0, limit);
}
