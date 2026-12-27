import { isMacPlatform } from "@/lib/keyboard";

const MAC: Record<string, string> = { Mod: "⌘", Shift: "⇧", Alt: "⌥" };

/** "Mod+Shift+X" as people read it: ⌘⇧X on a Mac, Ctrl+Shift+X elsewhere. */
export function keyLabel(keys: string): string {
  if (!keys) return "";
  const parts = keys.split("+");
  return isMacPlatform() ? parts.map((key) => MAC[key] ?? key).join("") : parts.map((key) => (key === "Mod" ? "Ctrl" : key)).join("+");
}

/** The same for `aria-keyshortcuts`. */
export function ariaKeys(keys: string): string | undefined {
  return keys ? keys.replace("Mod", isMacPlatform() ? "Meta" : "Control") : undefined;
}
