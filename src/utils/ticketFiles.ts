/** What a ticket accepts as a file, mirrored from the server's rules so that a wrong pick is caught before it is sent. */

const MB = 1024 * 1024;
const CAPS: Record<string, number> = { png: 10, jpg: 10, jpeg: 10, webp: 10, gif: 10, pdf: 10, txt: 10, log: 10, json: 10, mp4: 25, webm: 25, mov: 25 };

export const TICKET_FILE_ACCEPT = Object.keys(CAPS).map((extension) => `.${extension}`).join(",");

type Picked = Pick<File, "name" | "size">;
export type FileProblem = { name: string; why: "type" | "empty" | "size"; most?: number };

function problemOf({ name, size }: Picked): FileProblem | null {
  const most = CAPS[name.includes(".") ? name.slice(name.lastIndexOf(".") + 1).toLowerCase() : ""];
  if (!most) return { name, why: "type" };
  if (size === 0) return { name, why: "empty" };
  return size > most * MB ? { name, why: "size", most } : null;
}

/** The files that can be sent, at most `room` of them, and what is wrong with the others. */
export function sortFiles<T extends Picked>(files: readonly T[], room: number): { good: T[]; problems: FileProblem[]; tooMany: boolean } {
  const good = files.filter((file) => problemOf(file) === null);
  return { good: good.slice(0, room), problems: files.map(problemOf).filter((problem) => problem !== null), tooMany: good.length > room };
}
