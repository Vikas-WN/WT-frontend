"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import Link from "next/link";

import { OpportunitiesSection } from "@/components/dashboard/clients/OpportunitiesSection";
import { DetailList } from "@/components/dashboard/ui/DetailList";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { CLIENTS_COPY as COPY } from "@/constants/clients";
import { OPPORTUNITIES_COPY } from "@/constants/projectRecord";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useProjectOpportunities } from "@/hooks/allocation/useProjectRecord";
import { useClientDetail } from "@/hooks/clients/useClients";
import type { ClientRecord } from "@/types/client";

function contact(...lines: (string | null)[]) {
  const [first, ...rest] = lines.filter((line): line is string => Boolean(line));
  if (!first) return null;
  return <>{first}{rest.map((line) => <span key={line} className="block text-xs font-normal text-wt-text-muted">{line}</span>)}</>;
}

function colleague(name: string | null, email: string | null) {
  if (!name && !email) return null;
  return <WithFace name={name ?? email ?? ""} who={personKey({ email })}>{contact(name, email)}</WithFace>;
}

function ClientProjects({ client }: { client: ClientRecord }) {
  const projects = client.projects ?? [];
  return (
    <section aria-label={COPY.projects}>
      <h3 className="mb-2 text-base font-semibold text-wt-text">{COPY.projects}</h3>
      {projects.length ? (
        <ul className="divide-y divide-wt-border border-y border-wt-border">
          {projects.map((project) => (
            <li key={project.projectCode || project.projectName} className="flex items-center justify-between gap-3 py-2 text-sm">
              <div className="min-w-0">
                <Link href={`${DASHBOARD_ROUTES.allocation}?project=${encodeURIComponent(project.projectCode)}`} aria-label={COPY.openProject(project.projectName || project.projectCode)} className="block truncate font-medium text-wt-text hover:text-wt-brand hover:underline">{project.projectName || project.projectCode}</Link>
                <p className="text-xs text-wt-text-muted">{project.projectCode}</p>
              </div>
              <WtStatusBadge tone={project.isActive ? "success" : "neutral"}>{project.isActive ? COPY.active : COPY.inactive}</WtStatusBadge>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState variant="inline" title={COPY.noProjects} />
      )}
    </section>
  );
}

function ClientRecordDetail({ client }: { client: ClientRecord }) {
  // WK Business keys opportunities by its own client id, never by WebTrak's number.
  const externalId = String(client.externalId ?? "").trim() || null;
  const { query, ofClient, integrationOff } = useProjectOpportunities(externalId, NO_LINKS);
  return (
    <div className="space-y-6">
      <DetailList
        items={[
          { label: COPY.status, value: <WtStatusBadge tone={client.isActive ? "success" : "neutral"}>{client.isActive ? COPY.active : COPY.inactive}</WtStatusBadge> },
          { label: COPY.address, value: client.address },
          { label: COPY.accountManager, value: colleague(client.accountManagerName, client.accountManagerEmail) },
          { label: COPY.deliveryManager, value: colleague(client.deliveryManagerName, client.deliveryManagerEmail) },
          { label: COPY.projectManager, value: colleague(client.projectManagerName, client.projectManagerEmail) },
          { label: COPY.contact, value: colleague(client.pocInternalName, client.pocInternalEmail) },
          { label: COPY.clientContact, value: contact(client.spocExternalName, client.spocExternalEmail, client.spocExternalPhone) },
        ]}
      />
      <ClientProjects client={client} />
      <OpportunitiesSection items={ofClient} hasClient={Boolean(externalId)} noClient={COPY.noWkClient} none={OPPORTUNITIES_COPY.noneForClient} integrationOff={integrationOff} loading={query.isLoading} refreshing={query.isFetching} failed={query.isError} count={OPPORTUNITIES_COPY.count(ofClient.length)} onRefresh={() => void query.refetch()} />
    </div>
  );
}

const NO_LINKS: readonly string[] = [];

/** One client beside the list. The list's own record is used when it is there; a link to another page loads it. */
export function ClientPanel({ id, clients, listLoading, onClose }: { id: string; clients: readonly ClientRecord[]; listLoading: boolean; onClose: () => void }) {
  const listed = clients.find((client) => String(client.id) === id);
  const detail = useClientDetail(id && !listed && !listLoading ? id : null, true);
  const client = listed ?? detail.data ?? null;
  return (
    <SidePanel open={Boolean(id)} onClose={onClose} width="lg" title={client?.name ?? COPY.client}>
      {client ? (
        <ClientRecordDetail key={id} client={client} />
      ) : detail.isLoading || listLoading ? (
        <div role="status" aria-label={COPY.loadingOne} className="space-y-3">{[0, 1, 2, 3].map((n) => <Skeleton key={n} className="h-9 w-full" />)}</div>
      ) : (
        <EmptyState variant="inline" title={COPY.notFound} description={COPY.notFoundHint} />
      )}
    </SidePanel>
  );
}
