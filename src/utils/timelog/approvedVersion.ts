/** What an entry said when it was approved, listing only what its correction changes. No imports, so it can be unit-tested. */

type Version = {
  project_code: string;
  project_name?: string | null;
  log_date: string;
  hours: number;
  start_time?: string | null;
  end_time?: string | null;
  task_category: string;
  sub_category?: string | null;
  description?: string | null;
};

const work = (v: Version) => [v.task_category.replaceAll("_", " "), v.sub_category].filter(Boolean).join(" / ");
const clock = (v: Version) => (v.start_time && v.end_time ? `${v.start_time} – ${v.end_time}, ${v.hours}h` : `${v.hours}h`);

export function approvedValues(approved: Version, now: Version): string[] {
  const parts: string[] = [];
  if (approved.log_date !== now.log_date) parts.push(approved.log_date);
  if (clock(approved) !== clock(now)) parts.push(clock(approved));
  if (approved.project_code !== now.project_code) parts.push(approved.project_name || approved.project_code);
  if (work(approved) !== work(now)) parts.push(work(approved));
  if ((approved.description ?? "") !== (now.description ?? "")) parts.push(`“${approved.description ?? ""}”`);
  return parts;
}
