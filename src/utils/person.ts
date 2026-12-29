import { YOU } from "@/constants/person";

/** Flat, muted fills: enough to tell people apart, quiet in a long table. White initials clear 4.5:1 on each. */
const COLORS = ["#41608f", "#23716b", "#4a7050", "#85601f", "#96513f", "#87486a", "#635698", "#51677c"] as const;

/** "Asha Rao | Webknot" is how some accounts are called. Only the part before the line is the person's name. */
export function plainPersonName(name: string | null | undefined): string {
  const whole = String(name ?? "").trim();
  return whole.split("|")[0].trim() || whole;
}

/** My own name says so: "Asha Rao (You)". */
export function nameWithYou(name: string, isMe: boolean): string {
  return isMe ? `${name} ${YOU}` : name;
}

/** The first letter of the first name and of the last name: "Asha Devi Rao" is "AR", "Asha" is "A". */
export function personInitials(name: string | null | undefined): string {
  const words = plainPersonName(name).split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return letters.map((word) => Array.from(word)[0].toUpperCase()).join("") || "?";
}

/** The colour behind the initials. It comes from the name alone, so a person has the same one on every screen. */
export function personColor(name: string | null | undefined): string {
  let hash = 2166136261;
  for (const letter of plainPersonName(name).toLowerCase()) hash = Math.imul(hash ^ (letter.codePointAt(0) ?? 0), 16777619);
  return COLORS[(hash >>> 0) % COLORS.length];
}

/** How to ask the backend about someone: whichever of these the screen has. Empty when it has none. */
export function personKey({ email, empId, userId }: { email?: string | null; empId?: string | null; userId?: number | string | null }): string {
  const known = email?.trim() || empId?.trim();
  if (known) return known.toLowerCase();
  return Number(userId) > 0 ? `#${Number(userId)}` : "";
}
