"use client";

import { UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { AddMemberPanel } from "@/components/dashboard/spaces/AddMemberPanel";
import { SpaceMemberRow } from "@/components/dashboard/spaces/SpaceMemberRow";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { PEOPLE_COPY as COPY, PICKER_COPY } from "@/constants/spaces";
import { useMemberSearch } from "@/hooks/spaces/useMemberSearch";
import { useChangeSpace, useRemoveMember } from "@/hooks/spaces/useSpaces";
import { showSuccessToast } from "@/lib/toast";
import { spaceService } from "@/services/space.service";
import type { Space, SpaceMember, SpaceRole } from "@/types/space";

/** With more people than this, a box to find one of them. */
const MANY = 10;

/** Who is in the space, why, and what they may do. */
export function SpacePeople({ space, isAdmin }: { space: Space; isAdmin: boolean }) {
  const router = useRouter();
  const change = useChangeSpace();
  const remove = useRemoveMember(space.key);
  // UI state: the panel to name someone, and the person about to be taken off.
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<SpaceMember | null>(null);
  // The name typed to find someone.
  const [typed, setTyped] = useState("");
  const { people, incomplete } = useMemberSearch(space, typed, { viewers: true });
  const setRole = (userId: number, role: SpaceRole) => change.mutateAsync(() => spaceService.setMember(space.key, userId, role)).then(() => showSuccessToast(COPY.saved), () => undefined);

  function takeOff(person: SpaceMember) {
    remove.mutate(person.user_id, {
      onSuccess: (left) => {
        if (left === null) router.push(DASHBOARD_ROUTES.spaces);
        else showSuccessToast(COPY.saved);
      },
      onSettled: () => setRemoving(null),
    });
  }

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-3xl text-sm text-wt-text-muted">{space.as_client ? COPY.hintForClient : COPY.hint}{isAdmin && space.clients_allowed ? ` ${COPY.hintClients}` : ""}</p>
        {isAdmin ? <Button variant="outline" onClick={() => setAdding(true)}><UserPlus aria-hidden /> {COPY.add}</Button> : null}
      </div>
      {space.people_total > MANY ? <SearchInput id="space-people-search" value={typed} onChange={setTyped} placeholder={PICKER_COPY.search} aria-label={PICKER_COPY.search} className="sm:w-72" /> : null}
      <ul className="divide-y divide-wt-border rounded-xl border border-wt-border bg-wt-surface-1">
        {people.map((person) => (
          <SpaceMemberRow key={person.user_id} person={person} isMe={person.user_id === space.me} isAdmin={isAdmin} busy={change.isPending} onRole={(role) => void setRole(person.user_id, role)} onRemove={() => setRemoving(person)} />
        ))}
        {typed && people.length === 0 ? <li className="px-4 py-6 text-center text-sm text-wt-text-muted">{PICKER_COPY.none}</li> : null}
      </ul>
      {incomplete && !typed ? <p className="text-sm text-wt-text-muted">{PICKER_COPY.morePeople(space.people_total)}</p> : null}
      {adding ? <AddMemberPanel space={space} busy={change.isPending} onClose={() => setAdding(false)} onAdd={(userId, role) => void change.mutateAsync(() => spaceService.setMember(space.key, userId, role)).then(() => setAdding(false), () => undefined)} /> : null}
      <ConfirmDialog
        open={removing !== null}
        tone="danger"
        title={removing?.user_id === space.me ? COPY.leaveTitle : COPY.removeTitle(removing?.name ?? "")}
        description={removing?.user_id === space.me ? COPY.leaveHint : COPY.removeHint}
        confirmLabel={removing?.user_id === space.me ? COPY.leave : COPY.remove}
        loading={remove.isPending}
        onCancel={() => setRemoving(null)}
        onConfirm={() => { if (removing) takeOff(removing); }}
      />
    </section>
  );
}
