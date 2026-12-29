"use client";

import { useState, type ReactNode } from "react";

import { SpaceName } from "@/components/dashboard/spaces/SpaceName";
import { WorkTypeIcon } from "@/components/dashboard/spaces/WorkTypeIcon";
import { SpaceFace } from "@/components/dashboard/spaces/SpaceFace";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { DUE_OPTIONS, FILTER_COPY as COPY, PRIORITY_OPTIONS, SPRINT_OPTIONS } from "@/constants/spaces";
import { useMemberSearch } from "@/hooks/spaces/useMemberSearch";
import { useEpics } from "@/hooks/spaces/useTickets";
import type { Space, TicketFilter } from "@/types/space";
import { toggled } from "@/utils/spaces";
import { openSprints } from "@/utils/sprints";

/** With more people than this, a box to find one of them. */
const MANY = 8;

function Choice({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className="flex min-h-7 cursor-pointer items-center gap-2 text-sm text-wt-text pointer-coarse:min-h-11">
      <Checkbox checked={checked} onCheckedChange={onChange} />
      <span className="flex min-w-0 items-center gap-1.5">{children}</span>
    </label>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 text-xs font-medium text-wt-text-muted">{label}</legend>
      {children}
    </fieldset>
  );
}

/** Everything tickets can be filtered by. Used for the search on a page and for what a board shows. */
export function FilterFields({ space, filter, onChange, withStatus = false }: { space: Space; filter: TicketFilter; onChange: (filter: TicketFilter) => void; withStatus?: boolean }) {
  const epics = useEpics(space);
  // The name typed to find someone.
  const [typed, setTyped] = useState("");
  const { people } = useMemberSearch(space, typed);
  const set = (changes: Partial<TicketFilter>) => onChange({ ...filter, ...changes });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Group label={COPY.people}>
        <Choice checked={filter.mine} onChange={() => set({ mine: !filter.mine })}>{COPY.mine}</Choice>
        <Choice checked={filter.unassigned} onChange={() => set({ unassigned: !filter.unassigned })}>{COPY.unassigned}</Choice>
        {space.people_total > MANY ? <Input value={typed} onChange={(event) => setTyped(event.target.value)} aria-label={COPY.findPerson} placeholder={COPY.findPerson} className="my-1.5 h-8" /> : null}
        <div className="max-h-40 overflow-y-auto">
          {people.map((person) => (
            <Choice key={person.user_id} checked={filter.assignees.includes(person.user_id)} onChange={() => set({ assignees: toggled(filter.assignees, person.user_id) })}>
              <SpaceFace person={person} size="xs" card={false} />
              <span className="truncate"><SpaceName person={person} /></span>
            </Choice>
          ))}
        </div>
      </Group>
      <div className="space-y-4">
        <Group label={COPY.types}>
          {space.work_types.map((type) => (
            <Choice key={type.id} checked={filter.types.includes(type.id)} onChange={() => set({ types: toggled(filter.types, type.id) })}>
              <WorkTypeIcon type={type} /> {type.name}
            </Choice>
          ))}
        </Group>
        <Group label={COPY.priorities}>
          {PRIORITY_OPTIONS.map(({ value, label }) => (
            <Choice key={value} checked={filter.priorities.includes(value)} onChange={() => set({ priorities: toggled(filter.priorities, value) })}>{label}</Choice>
          ))}
        </Group>
      </div>
      {withStatus ? (
        <Group label={COPY.statuses}>
          {space.statuses.map((status) => (
            <Choice key={status.id} checked={filter.statuses.includes(status.id)} onChange={() => set({ statuses: toggled(filter.statuses, status.id) })}>{status.name}</Choice>
          ))}
        </Group>
      ) : null}
      <div className="space-y-4">
        <Group label={COPY.sprint}>
          {SPRINT_OPTIONS.map(({ value, label }) => (
            <Choice key={value} checked={filter.sprint === value} onChange={() => set({ sprint: filter.sprint === value ? "" : value })}>{label}</Choice>
          ))}
          {openSprints(space.sprints).map((sprint) => (
            <Choice key={sprint.id} checked={filter.sprints.includes(sprint.id)} onChange={() => set({ sprints: toggled(filter.sprints, sprint.id) })}><span className="truncate">{sprint.name}</span></Choice>
          ))}
        </Group>
        <Group label={COPY.due}>
          {DUE_OPTIONS.map(({ value, label }) => (
            <Choice key={value} checked={filter.due === value} onChange={() => set({ due: filter.due === value ? "" : value })}>{label}</Choice>
          ))}
        </Group>
        {epics.data?.length ? (
          <Group label={COPY.epics}>
            <div className="max-h-40 overflow-y-auto">
              {epics.data.map((epic) => (
                <Choice key={epic.number} checked={filter.epics.includes(epic.number)} onChange={() => set({ epics: toggled(filter.epics, epic.number) })}>
                  <span className="truncate">{epic.title}</span>
                </Choice>
              ))}
            </div>
          </Group>
        ) : null}
      </div>
    </div>
  );
}
