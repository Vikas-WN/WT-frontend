/** A person's name without the part some directories add after a bar. */
export const plainName = (name: string) => name.split("|")[0].trim();
