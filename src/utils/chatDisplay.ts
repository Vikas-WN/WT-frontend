/** Small display helpers for chat (kept free of app imports so they are easy to test). */

export function initialsOf(name: string): string {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return letters || "?";
}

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

/** Colours for avatars, picked from the name so a person always has the same one. */
const AVATAR_TONES = [
  "bg-wt-info-soft text-wt-info",
  "bg-wt-success-soft text-wt-success",
  "bg-wt-brand-soft text-wt-brand",
  "bg-wt-warning-soft text-wt-warning",
  "bg-wt-danger-soft text-wt-danger",
  "bg-wt-success-soft text-wt-success",
] as const;

export function avatarTone(name: string): string {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

/** People whose name matches what was typed after "@": those where a word starts with it come first. */
export function matchPeople<T extends { name: string }>(people: readonly T[], query: string, limit: number): T[] {
  const typed = query.trim().toLowerCase();
  const starts = (name: string) => name.startsWith(typed) || name.includes(` ${typed}`);
  const matches = people.filter((person) => person.name.toLowerCase().includes(typed));
  return [...matches.filter((m) => starts(m.name.toLowerCase())), ...matches.filter((m) => !starts(m.name.toLowerCase()))].slice(0, limit);
}
