/** Who did something, for screens: their name (without the "| Webknot" suffix), or the stored email when no user
 *  matches it. Pure and import-free (unit-tested in scripts/tests/pulseActorName.test.mjs). */
export function actorName(name: string | null | undefined, email: string | null | undefined, fallback = ""): string {
  const shown = (name ?? "").split("|")[0].trim();
  return shown || (email ?? "").trim() || fallback;
}
