"use client";

import { createContext, useContext, type ReactNode } from "react";

import { endpoints } from "@/api/endpoints";
import { FaceCircle } from "@/components/dashboard/ui/person/FaceCircle";
import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { cn } from "@/lib/utils";
import type { SpacePerson } from "@/types/space";
import { personKey } from "@/utils/person";

type FaceProps = Omit<Parameters<typeof PersonFace>[0], "name" | "who">;

const ClientView = createContext<string | null>(null);

/** The key of the space while someone from the client looks at it: photos come from the space then, and there is no card behind a face. */
export const SpaceClientView = ClientView.Provider;

/** The face of someone in a space. */
export function SpaceFace({ person, ...face }: { person: SpacePerson } & FaceProps) {
  const spaceKey = useContext(ClientView);
  // Clients are not in the directory of colleagues, so there is nothing to look up about them.
  if (person.client) return <FaceCircle name={person.name} size={face.size} className={face.className} />;
  if (spaceKey) return <FaceCircle name={person.name} photo={endpoints.spaces.personPhoto(spaceKey, person.user_id)} size={face.size} className={face.className} />;
  return <PersonFace name={person.name} who={personKey({ email: person.email, userId: person.user_id })} {...face} />;
}

/** The face left of a name, however that name is written. */
export function WithSpaceFace({ children, className, ...face }: { person: SpacePerson; children: ReactNode } & FaceProps) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <SpaceFace {...face} />
      <span className="min-w-0 flex-1">{children}</span>
    </span>
  );
}
