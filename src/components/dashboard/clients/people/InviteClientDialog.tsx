"use client";

import { useState } from "react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { AllocationFields } from "@/components/dashboard/clients/people/AllocationFields";
import { InputField, SelectField } from "@/components/dashboard/ui/forms";
import { Checkbox } from "@/components/ui/checkbox";
import { CLIENT_NAME_LIMIT, CLIENT_PEOPLE_COPY as COPY } from "@/constants/clientPeople";
import { useChangeClientPeople } from "@/hooks/clients/useClientPeople";
import { showSuccessToast } from "@/lib/toast";
import { clientPeopleService } from "@/services/clientPeople.service";
import type { ClientPeople } from "@/types/clientPeople";
import { todayApiDate } from "@/utils/apiDate";
import { allocationOf } from "@/utils/clientPeople";

/** Someone new from a client, with their first project and an invitation. */
export function InviteClientDialog({ data, onClose }: { data: ClientPeople; onClose: () => void }) {
  const change = useChangeClientPeople();
  // The form as typed, until it is sent.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [client, setClient] = useState("");
  const [place, setPlace] = useState({ project: "", start: todayApiDate(), end: "" });
  const [invite, setInvite] = useState(true);
  const allocation = allocationOf(place);

  const send = () => change.mutate(() => clientPeopleService.add({ name: name.trim(), email: email.trim(), client_id: Number(client), allocation, invite }), {
    onSuccess: () => { showSuccessToast(COPY.invited); onClose(); },
  });

  return (
    <WtFormDialog open title={COPY.add} submitLabel={COPY.send} onClose={onClose} onSubmit={send} loading={change.isPending} submitDisabled={!name.trim() || !email.includes("@") || !client || !allocation} maxWidthClass="max-w-lg">
      <div className="space-y-4">
        <InputField label={COPY.name} required value={name} autoComplete="off" onChange={(text) => setName(text.slice(0, CLIENT_NAME_LIMIT))} />
        <InputField label={COPY.email} required type="email" value={email} autoComplete="off" description={COPY.emailHint} onChange={setEmail} />
        <SelectField label={COPY.client} required value={client} placeholder={COPY.pickClient} onChange={(next) => { setClient(next); setPlace({ ...place, project: "" }); }} options={data.clients.map((one) => ({ value: String(one.client_id), label: one.name }))} />
        {client ? <AllocationFields draft={place} onChange={setPlace} projects={data.projects.filter((one) => String(one.client_id) === client)} /> : null}
        <label className="flex cursor-pointer items-center gap-2 text-sm text-wt-text"><Checkbox checked={invite} onCheckedChange={(on) => setInvite(on === true)} /> {COPY.invite}</label>
      </div>
    </WtFormDialog>
  );
}
