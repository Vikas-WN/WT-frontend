"use client";

import { createContext, useContext } from "react";

import { FROM_CLIENT, YOU } from "@/constants/person";
import type { SpacePerson } from "@/types/space";
import { nameWithYou } from "@/utils/person";

const Me = createContext<number | null>(null);

/** Tells every name inside a space who is looking at it. */
export const SpaceMe = Me.Provider;

/** A person's name as plain text, for a tooltip or a label: "Asha Rao (You)" when it is mine. */
export function useSpaceName(): (person: SpacePerson) => string {
  const me = useContext(Me);
  return (person) => (person.client && person.user_id !== me ? `${person.name} ${FROM_CLIENT}` : nameWithYou(person.name, person.user_id === me));
}

/** A person's name, with "(You)" after my own and "(Client)" after someone from the client. A long name is cut before that, so it always stays readable. */
export function SpaceName({ person }: { person: SpacePerson }) {
  const me = useContext(Me);
  const isMe = person.user_id === me;
  if (!isMe && !person.client) return person.name;
  return (
    <span className="inline-flex max-w-full align-bottom">
      <span className="truncate">{person.name}</span>
      <span className="shrink-0 whitespace-pre font-normal text-wt-text-muted">{` ${isMe ? YOU : FROM_CLIENT}`}</span>
    </span>
  );
}
