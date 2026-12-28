import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";

/** A person in a report: the name, and the address that tells two people with the same name apart. */
export function PersonCell({ name, email }: { name: string; email: string }) {
  return (
    <WithFace name={name} who={personKey({ email })}>
      <span className="block truncate font-medium text-wt-text">{name}</span>
      {email ? <span className="block truncate text-xs font-normal text-wt-text-muted">{email}</span> : null}
    </WithFace>
  );
}
