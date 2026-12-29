"use client";

import { UserPlus } from "lucide-react";
import { useState } from "react";

import { RecordTable } from "@/components/dashboard/allocation/RecordTable";
import { ClientPersonPanel } from "@/components/dashboard/clients/people/ClientPersonPanel";
import { InviteClientDialog } from "@/components/dashboard/clients/people/InviteClientDialog";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { FaceCircle } from "@/components/dashboard/ui/person/FaceCircle";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { CLIENT_PEOPLE_COPY as COPY } from "@/constants/clientPeople";
import { useClientPeople } from "@/hooks/clients/useClientPeople";
import type { ClientPerson } from "@/types/clientPeople";
import type { RecordColumn } from "@/types/recordTable";
import { formatApiDateTimeDisplay } from "@/utils/apiDate";
import { findClientPeople } from "@/utils/clientPeople";

const columns = (onOpen: (id: number) => void): RecordColumn<ClientPerson>[] => [
  {
    key: "name",
    label: COPY.person,
    cell: (one) => (
      <span className="flex min-w-0 items-center gap-2.5">
        <FaceCircle name={one.name} size="sm" />
        <span className="min-w-0">
          <button type="button" aria-label={COPY.open(one.name)} onClick={() => onOpen(one.user_id)} className="block max-w-full truncate rounded-sm text-left font-medium text-wt-text hover:text-wt-brand hover:underline">{one.name}</button>
          <span className="block truncate text-xs font-normal text-wt-text-muted">{one.email}</span>
        </span>
      </span>
    ),
  },
  { key: "client", label: COPY.client, cell: (one) => one.client_name },
  { key: "projects", label: COPY.projects, wide: true, cell: (one) => one.allocations.filter((has) => has.state !== "ENDED").map((has) => has.project_name).join(", ") || <span className="text-wt-text-muted">{COPY.noProjects}</span> },
  { key: "seen", label: COPY.lastSeen, cell: (one) => <span className="text-wt-text-muted">{one.last_seen ? formatApiDateTimeDisplay(one.last_seen) : COPY.never}</span> },
  { key: "status", label: COPY.status, cell: (one) => <WtStatusBadge tone={one.active ? "success" : "neutral"}>{one.active ? COPY.on : COPY.off}</WtStatusBadge> },
];

/** Who has been invited from our clients, and which projects they can follow. */
export function ClientPeopleView() {
  const query = useClientPeople();
  // UI state: what was typed to find someone, who is open, and whether someone is being invited.
  const [typed, setTyped] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const [inviting, setInviting] = useState(false);
  const { data } = query;

  if (query.isPending) return <TableRowsSkeleton rows={6} columns={5} />;
  if (!data) return <EmptyState title={COPY.loadFailed} action={<Button variant="outline" onClick={() => void query.refetch()}>{COPY.retry}</Button>} />;
  const people = findClientPeople(data.people, typed);
  const open = data.people.find((one) => one.user_id === openId);
  const add = <Button variant="brand" onClick={() => setInviting(true)}><UserPlus aria-hidden /> {COPY.add}</Button>;

  return (
    <div className="space-y-3">
      <p className="max-w-3xl text-sm text-wt-text-muted">{COPY.hint}</p>
      {data.people.length === 0 ? <EmptyState title={COPY.empty} description={COPY.emptyHint} action={add} /> : (
        <section aria-label={COPY.list} className="wt-list-workspace">
          <ListToolbar search={<SearchInput id="client-people-search" value={typed} onChange={setTyped} placeholder={COPY.search} aria-label={COPY.search} />} count={COPY.count(people.length)} actions={add} />
          {people.length > 0 ? <RecordTable label={COPY.list} columns={columns(setOpenId)} rows={people} rowKey={(one) => String(one.user_id)} /> : <EmptyState variant="inline" title={COPY.noMatch} />}
        </section>
      )}
      {open ? <ClientPersonPanel key={open.user_id} person={open} projects={data.projects} onClose={() => setOpenId(null)} /> : null}
      {inviting ? <InviteClientDialog data={data} onClose={() => setInviting(false)} /> : null}
    </div>
  );
}
