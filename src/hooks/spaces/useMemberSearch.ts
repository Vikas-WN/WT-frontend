"use client";

import { useSpacePeople } from "@/hooks/spaces/useSprints";
import type { Space, SpaceMember } from "@/types/space";

/** The people of a space who fit what was typed, me first: those who can have tickets, or with `viewers` everyone. A big space sends only some of them; the rest are searched for. */
export function useMemberSearch(space: Space, typed: string, { open = true, viewers = false } = {}): { people: SpaceMember[]; incomplete: boolean } {
  const incomplete = space.people_total > space.members.length;
  const found = useSpacePeople(space.key, typed, open && incomplete);
  const words = typed.trim().toLowerCase();
  const near = space.members.filter((person) => person.name.toLowerCase().includes(words));
  const known = new Set(near.map((person) => person.user_id));
  const people = [...near, ...(words ? found.data ?? [] : []).filter((person) => !known.has(person.user_id))].filter((person) => viewers || person.role !== "VIEWER");
  return { people: people.sort((a, b) => Number(b.user_id === space.me) - Number(a.user_id === space.me)), incomplete };
}
