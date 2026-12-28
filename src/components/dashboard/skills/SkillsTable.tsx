import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { RecordTable } from "@/components/dashboard/allocation/RecordTable";
import { SkillRating } from "@/components/dashboard/skills/SkillRating";
import { SKILLS_COPY as COPY } from "@/constants/skillsMatrix";
import type { RecordColumn } from "@/types/recordTable";
import type { SkillsPerson } from "@/types/skillsMatrix";

function Person({ person }: { person: SkillsPerson }) {
  const details = [person.designation, person.department, person.emp_id].filter(Boolean).join(" · ");
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <PersonFace name={person.name} who={personKey({ email: person.email })} />
      <span className="min-w-0">
        <span className="block truncate font-medium text-wt-text">{person.name}</span>
        <span className="block truncate text-xs font-normal text-wt-text-muted" title={details}>{details}</span>
      </span>
    </span>
  );
}

const columnsFor = (skills: readonly string[], showFree: boolean): RecordColumn<SkillsPerson>[] => [
  { key: "person", label: COPY.person, className: "min-w-56", cell: (person) => <Person person={person} /> },
  ...skills.map((skill, index): RecordColumn<SkillsPerson> => ({ key: `skill-${skill}`, label: skill, cell: (person) => <SkillRating rating={person.ratings[index] ?? null} /> })),
  ...(showFree ? [{ key: "free", label: COPY.availability, cell: (person: SkillsPerson) => person.free_label ?? "—" }] : []),
  {
    key: "projects",
    label: COPY.projects,
    className: "max-w-64",
    wide: true,
    cell: (person) => <span className="block truncate text-wt-text-muted" title={person.projects.join(", ") || undefined}>{person.projects.join(", ") || COPY.noProject}</span>,
  },
];

/** People against the skills asked for. Availability is only there when the question names a time. */
export function SkillsTable({ people, skills }: { people: readonly SkillsPerson[]; skills: readonly string[] }) {
  const showFree = people.some((person) => person.free_percent !== null);
  return <RecordTable label={COPY.list} columns={columnsFor(skills, showFree)} rows={people} rowKey={(person) => String(person.user_id)} />;
}
