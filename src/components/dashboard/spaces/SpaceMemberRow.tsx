import { WithSpaceFace } from "@/components/dashboard/spaces/SpaceFace";
import { SpaceName } from "@/components/dashboard/spaces/SpaceName";
import { DropdownSelect } from "@/components/dashboard/ui/DropdownSelect";
import { Button } from "@/components/ui/button";
import { PEOPLE_COPY as COPY, SPACE_ROLE, SPACE_ROLE_OPTIONS } from "@/constants/spaces";
import type { SpaceMember, SpaceRole } from "@/types/space";

export function SpaceMemberRow({ person, isMe, isAdmin, busy, onRole, onRemove }: { person: SpaceMember; isMe: boolean; isAdmin: boolean; busy: boolean; onRole: (role: SpaceRole) => void; onRemove: () => void }) {
  const mayRemove = person.named && (isAdmin || isMe);
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-sm">
      <WithSpaceFace person={person} size="sm" className="min-w-52 flex-1">
        <span className="block truncate font-medium text-wt-text"><SpaceName person={person} /></span>
        <span className="block truncate text-xs text-wt-text-muted">{person.client ? COPY.fromClient : person.named ? COPY.named : COPY.allocated}</span>
      </WithSpaceFace>
      {person.client ? <span title={COPY.clientDoes} className="text-wt-text-muted">{COPY.client}</span> : isAdmin ? (
        <div className="w-44"><DropdownSelect value={person.role} disabled={busy} clearSelectionOnEmptyInput={false} showClear={false} aria-label={COPY.role(person.name)} onChange={(role) => { if (role && role !== person.role) onRole(role as SpaceRole); }} options={SPACE_ROLE_OPTIONS} /></div>
      ) : <span title={SPACE_ROLE[person.role].does} className="text-wt-text-muted">{SPACE_ROLE[person.role].label}</span>}
      {mayRemove ? <Button variant="ghost" size="sm" disabled={busy} onClick={onRemove}>{isMe ? COPY.leave : COPY.remove}</Button> : null}
    </li>
  );
}
