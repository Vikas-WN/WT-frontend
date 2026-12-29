import type { ClientAllocationInput, ClientPerson } from "@/types/clientPeople";
import { compareApiDates, isValidApiDate } from "@/utils/apiDate";

/** What was typed as an allocation, or null while something is missing or the last day is before the first. */
export function allocationOf({ project, start, end }: { project: string; start: string; end: string }): ClientAllocationInput | null {
  if (!Number(project) || !isValidApiDate(start) || (end !== "" && !isValidApiDate(end))) return null;
  if (end && compareApiDates(end, start) < 0) return null;
  return { project_id: Number(project), start_date: start, end_date: end || null };
}

/** The people whose name, email or company fits what was typed. */
export function findClientPeople(people: readonly ClientPerson[], typed: string): ClientPerson[] {
  const words = typed.trim().toLowerCase();
  return people.filter((one) => `${one.name} ${one.email} ${one.client_name}`.toLowerCase().includes(words));
}
