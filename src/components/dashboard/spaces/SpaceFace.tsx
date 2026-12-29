import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import type { SpacePerson } from "@/types/space";
import { personKey } from "@/utils/person";

type FaceProps = Omit<Parameters<typeof PersonFace>[0], "name" | "who">;

/** The face of someone in a space. */
export function SpaceFace({ person, ...face }: { person: SpacePerson } & FaceProps) {
  return <PersonFace name={person.name} who={personKey({ email: person.email, userId: person.user_id })} {...face} />;
}
