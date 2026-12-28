/** A person in a report: the name, and the address that tells two people with the same name apart. */
export function PersonCell({ name, email }: { name: string; email: string }) {
  return (
    <span className="block min-w-0">
      <span className="block truncate font-medium text-wt-text">{name}</span>
      {email ? <span className="block truncate text-xs font-normal text-wt-text-muted">{email}</span> : null}
    </span>
  );
}
