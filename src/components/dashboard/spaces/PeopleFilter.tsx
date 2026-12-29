import { SpaceFace } from "@/components/dashboard/spaces/SpaceFace";
import { SPACE_COPY as COPY } from "@/constants/spaces";
import { cn } from "@/lib/utils";
import type { Space, TicketFilter } from "@/types/space";
import { toggled } from "@/utils/spaces";

const FACES = 5;

/** The team's faces: one click shows only that person's tickets, another one everything again. */
export function PeopleFilter({ space, filter, onChange }: { space: Space; filter: TicketFilter; onChange: (filter: TicketFilter) => void }) {
  const others = space.members.filter((person) => person.role !== "VIEWER" && person.user_id !== space.me);
  // Someone chosen in the filter menu shows up here too.
  const chosen = others.filter((person) => filter.assignees.includes(person.user_id));
  const people = [...new Set([...chosen, ...others])].slice(0, Math.max(FACES, chosen.length));
  if (people.length === 0) return null;
  return (
    <div className="hidden items-center gap-0.5 lg:flex">
      {people.map((person) => {
        const on = filter.assignees.includes(person.user_id);
        return (
          <button key={person.user_id} type="button" aria-pressed={on} aria-label={COPY.assigned(person.name)} title={person.name} onClick={() => onChange({ ...filter, assignees: toggled(filter.assignees, person.user_id) })} className={cn("cursor-pointer rounded-full p-0.5 outline-none ring-inset transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-wt-brand", on ? "opacity-100 ring-2 ring-wt-brand" : filter.assignees.length > 0 ? "opacity-50" : "opacity-90")}>
            <SpaceFace person={person} size="sm" card={false} />
          </button>
        );
      })}
    </div>
  );
}
