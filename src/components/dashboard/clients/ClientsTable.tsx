import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { RecordTable } from "@/components/dashboard/allocation/RecordTable";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { CLIENTS_COPY as COPY } from "@/constants/clients";
import type { ClientRecord } from "@/types/client";
import type { RecordColumn } from "@/types/recordTable";

const SHOWN_PROJECTS = 2;

function Owner({ name, email }: { name: string | null; email: string | null }) {
  if (!name && !email) return <span className="text-wt-text-muted">—</span>;
  return <WithFace name={name || email || ""} who={personKey({ email })} size="xs"><span className="block truncate" title={email ?? undefined}>{name || email}</span></WithFace>;
}

function Projects({ client }: { client: ClientRecord }) {
  const names = (client.projects ?? []).map((project) => project.projectName || project.projectCode);
  if (!client.projectCount && !names.length) return <span className="text-wt-text-muted">—</span>;
  const rest = names.length - SHOWN_PROJECTS;
  return (
    <>
      <span className="font-medium tabular-nums">{client.projectCount}</span>
      {names.length ? <span className="ml-2 text-xs text-wt-text-muted" title={names.join(", ")}>{names.slice(0, SHOWN_PROJECTS).join(", ")}{rest > 0 ? ` ${COPY.more(rest)}` : ""}</span> : null}
    </>
  );
}

const columns = (onOpen: (id: string) => void): RecordColumn<ClientRecord>[] => [
  {
    key: "name",
    label: COPY.client,
    cell: (client) => (
      <>
        <button type="button" aria-label={COPY.open(client.name)} onClick={() => onOpen(String(client.id))} className="block max-w-full truncate rounded-sm text-left font-medium text-wt-text hover:text-wt-brand hover:underline">{client.name}</button>
        <span className="block truncate text-xs font-normal text-wt-text-muted" title={client.address ?? undefined}>{client.address || COPY.noAddress}</span>
      </>
    ),
  },
  { key: "status", label: COPY.status, cell: (client) => <WtStatusBadge tone={client.isActive ? "success" : "neutral"}>{client.isActive ? COPY.active : COPY.inactive}</WtStatusBadge> },
  { key: "account", label: COPY.accountManager, cell: (client) => <Owner name={client.accountManagerName} email={client.accountManagerEmail} /> },
  { key: "delivery", label: COPY.deliveryManager, cell: (client) => <Owner name={client.deliveryManagerName} email={client.deliveryManagerEmail} /> },
  { key: "projects", label: COPY.projects, className: "max-w-[24rem]", wide: true, cell: (client) => <Projects client={client} /> },
];

export function ClientsTable({ clients, onOpen }: { clients: readonly ClientRecord[]; onOpen: (id: string) => void }) {
  return <RecordTable label={COPY.list} columns={columns(onOpen)} rows={clients} rowKey={(client) => String(client.id)} />;
}
