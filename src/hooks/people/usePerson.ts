import { useQuery } from "@tanstack/react-query";

import { PERSON_QUERY_KEYS } from "@/constants/person";
import { peopleService } from "@/services/people.service";
import { gather } from "@/utils/gather";

const HALF_HOUR = 30 * 60_000;

/** A table asks about fifty people at once; this makes one call of it. */
const ask = gather(async (keys) => new Map(((await peopleService.lookUp(keys)).data ?? []).map((person) => [person.key, person])));

/** Who is behind an email, employee ID or account number (see `personKey`). Null when there is nobody. */
export function usePerson(key: string) {
  return useQuery({ queryKey: PERSON_QUERY_KEYS.one(key), queryFn: () => ask(key), enabled: Boolean(key), staleTime: HALF_HOUR, gcTime: HALF_HOUR, retry: 1 });
}
