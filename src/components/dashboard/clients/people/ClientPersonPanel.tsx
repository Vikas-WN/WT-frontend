"use client";

import { useState } from "react";

import { AllocationFields } from "@/components/dashboard/clients/people/AllocationFields";
import { ClientAllocationRow } from "@/components/dashboard/clients/people/ClientAllocationRow";
import { InputField } from "@/components/dashboard/ui/forms";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CLIENT_NAME_LIMIT, CLIENT_PEOPLE_COPY as COPY } from "@/constants/clientPeople";
import { useChangeClientPeople, useInviteAgain } from "@/hooks/clients/useClientPeople";
import { showSuccessToast } from "@/lib/toast";
import { clientPeopleService as service } from "@/services/clientPeople.service";
import type { ClientAllocation, ClientPeople, ClientPerson } from "@/types/clientPeople";
import { todayApiDate } from "@/utils/apiDate";
import { allocationOf } from "@/utils/clientPeople";

/** Someone from a client: their name, their projects, the invitation, and switching the account off. */
export function ClientPersonPanel({ person, projects, onClose }: { person: ClientPerson; projects: ClientPeople["projects"]; onClose: () => void }) {
  const change = useChangeClientPeople();
  const invite = useInviteAgain();
  // The name as typed, the project being added, and what waits for a yes.
  const [name, setName] = useState(person.name);
  const [adding, setAdding] = useState<{ project: string; start: string; end: string } | null>(null);
  const [removing, setRemoving] = useState<ClientAllocation | null>(null);
  const [closing, setClosing] = useState(false);
  const id = person.user_id;
  const next = adding ? allocationOf(adding) : null;
  const free = projects.filter((one) => one.client_id === person.client_id && !person.allocations.some((has) => has.project_id === one.project_id));
  const save = (call: Parameters<typeof change.mutateAsync>[0]) => change.mutateAsync(call).then(() => showSuccessToast(COPY.saved));
  const switchTo = (active: boolean) => void save(() => service.change(id, { active })).catch(() => undefined).finally(() => setClosing(false));

  return (
    <SidePanel open width="lg" title={person.name} description={`${person.client_name} · ${person.email}`} onClose={onClose} footer={
      <>
        <Button variant="outline" size="sm" disabled={!person.active || invite.isPending} onClick={() => invite.mutate(id, { onSuccess: () => showSuccessToast(COPY.invitedAgain) })}>{COPY.inviteAgain}</Button>
        <Button variant={person.active ? "destructive" : "outline"} size="sm" disabled={change.isPending} onClick={() => (person.active ? setClosing(true) : switchTo(true))}>{person.active ? COPY.switchOff : COPY.switchOn}</Button>
      </>
    }>
      <div className="space-y-6">
        <form className="flex items-end gap-2" onSubmit={(event) => { event.preventDefault(); void save(() => service.change(id, { name: name.trim() })).catch(() => undefined); }}>
          <div className="min-w-0 flex-1"><InputField label={COPY.name} required value={name} onChange={(text) => setName(text.slice(0, CLIENT_NAME_LIMIT))} /></div>
          <Button type="submit" variant="outline" disabled={!name.trim() || name.trim() === person.name || change.isPending}>{COPY.save}</Button>
        </form>
        <section aria-label={COPY.allocations} className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold text-wt-text">{COPY.allocations}</h3>
            {adding ? null : <Button variant="outline" size="sm" disabled={free.length === 0} title={free.length === 0 ? COPY.noProjectsToPick : undefined} onClick={() => setAdding({ project: "", start: todayApiDate(), end: "" })}>{COPY.allocate}</Button>}
          </div>
          {adding ? (
            <form className="space-y-3 rounded-lg border border-wt-border p-3" onSubmit={(event) => { event.preventDefault(); if (next) void save(() => service.allocate(id, next)).then(() => setAdding(null), () => undefined); }}>
              <AllocationFields draft={adding} onChange={setAdding} projects={free} />
              <div className="flex gap-2">
                <Button type="submit" size="sm" variant="brand" disabled={!next || change.isPending}>{COPY.save}</Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => setAdding(null)}>{COPY.cancel}</Button>
              </div>
            </form>
          ) : null}
          {person.allocations.length > 0 ? (
            <ul className="divide-y divide-wt-border rounded-lg border border-wt-border">
              {person.allocations.map((one) => <ClientAllocationRow key={one.id} allocation={one} busy={change.isPending} onSave={(dates) => save(() => service.allocate(id, dates))} onRemove={() => setRemoving(one)} />)}
            </ul>
          ) : <p className="text-sm text-wt-text-muted">{COPY.noProjects}</p>}
        </section>
      </div>
      <ConfirmDialog open={closing} tone="danger" title={COPY.offTitle(person.name)} description={COPY.offHint} confirmLabel={COPY.switchOff} loading={change.isPending} onCancel={() => setClosing(false)} onConfirm={() => switchTo(false)} />
      <ConfirmDialog open={removing !== null} tone="danger" title={COPY.removeTitle(person.name, removing?.project_name ?? "")} description={COPY.removeHint} confirmLabel={COPY.removeAllocation} loading={change.isPending} onCancel={() => setRemoving(null)} onConfirm={() => { if (removing) void save(() => service.removeAllocation(id, removing.project_id)).catch(() => undefined).finally(() => setRemoving(null)); }} />
    </SidePanel>
  );
}
