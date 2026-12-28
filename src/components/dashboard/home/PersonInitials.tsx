import { initialsOf } from "@/components/dashboard/home/attendance/attendanceMeta";

/** A small neutral circle with someone's initials. Decoration only: the name is always beside it. */
export function PersonInitials({ name }: { name: string }) {
  return (
    <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-wt-surface-3 text-2xs font-medium text-wt-text-muted">
      {initialsOf(name)}
    </span>
  );
}
