"use client";

import { useState } from "react";

import { PersonPicker } from "@/components/dashboard/chat/PersonPicker";
import { SelectField } from "@/components/dashboard/ui/forms";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { PEOPLE_COPY as COPY, SPACE_ROLE, SPACE_ROLE_OPTIONS } from "@/constants/spaces";
import type { Space, SpaceRole } from "@/types/space";

/** First the role, then the person: picking the person adds them. */
export function AddMemberPanel({ space, busy, onAdd, onClose }: { space: Space; busy: boolean; onAdd: (userId: number, role: SpaceRole) => void; onClose: () => void }) {
  // UI state: the role the next person gets.
  const [role, setRole] = useState<SpaceRole>("MEMBER");
  return (
    <SidePanel open title={COPY.add} description={COPY.addHint} onClose={onClose}>
      <div className="space-y-4">
        <div>
          <SelectField label={COPY.newRole} value={role} clearSelectionOnEmptyInput={false} onChange={(next) => { if (next) setRole(next as SpaceRole); }} options={SPACE_ROLE_OPTIONS} />
          <p className="mt-1 text-xs text-wt-text-muted">{SPACE_ROLE[role].does}</p>
        </div>
        <PersonPicker exclude={space.members.map((person) => person.user_id)} onPick={(person) => { if (!busy) onAdd(person.user_id, role); }} />
      </div>
    </SidePanel>
  );
}
