import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { ChevronRight } from "lucide-react";

import { PagedList } from "@/components/dashboard/ui/PagedList";
import { FORM_COPY as COPY } from "@/constants/forms";
import type { FormPerson, FormQuestion, FormResponseRow } from "@/types/form";
import { formatApiDateTimeDisplay } from "@/utils/apiDate";

const matches = (person: FormPerson, needle: string) => `${person.name} ${person.email}`.toLowerCase().includes(needle);

function answerText(value: unknown): string {
  if (Array.isArray(value)) return value.join(", ");
  if (value === true) return COPY.yes;
  if (value === false) return COPY.no;
  return String(value ?? "—");
}

function PersonAnswers({ row, labels }: { row: FormResponseRow; labels: Map<string, string> }) {
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center gap-2 py-2 text-sm [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-4 shrink-0 text-wt-text-muted transition-transform group-open:rotate-90" aria-hidden />
        <PersonFace name={row.name} who={personKey({ email: row.email })} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-wt-text">{row.name}</span>
          <span className="block truncate text-xs text-wt-text-muted">{[row.email, row.department].filter(Boolean).join(" · ")}</span>
        </span>
        {row.submitted_at ? <span className="shrink-0 text-xs tabular-nums text-wt-text-muted">{formatApiDateTimeDisplay(row.submitted_at)}</span> : null}
      </summary>
      <dl className="space-y-3 pb-4 pl-6 pt-1 text-sm">
        {Object.entries(row.answers).map(([id, value]) => (
          <div key={id}>
            <dt className="text-xs text-wt-text-muted">{labels.get(id) ?? id}</dt>
            <dd className="whitespace-pre-wrap break-words text-wt-text">{answerText(value)}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

/** Who answered; open a person to read their answers. */
export function AnsweredPeople({ responses, questions }: { responses: FormResponseRow[]; questions: FormQuestion[] }) {
  const labels = new Map(questions.map((question) => [question.id, question.label]));
  return (
    <PagedList
      items={responses}
      idPrefix="form-answered"
      empty={<p className="text-sm text-wt-text-muted">{COPY.noAnswers}</p>}
      matches={matches}
      wrap={(rows) => <div className="divide-y divide-wt-border">{rows}</div>}
      renderItem={(row) => <PersonAnswers key={row.email} row={row} labels={labels} />}
    />
  );
}

export function PendingPeople({ people }: { people: FormPerson[] }) {
  return (
    <PagedList
      items={people}
      idPrefix="form-pending"
      empty={<p className="text-sm text-wt-text-muted">{COPY.everyoneAnswered}</p>}
      matches={matches}
      wrap={(rows) => <ul className="divide-y divide-wt-border">{rows}</ul>}
      renderItem={(person) => (
        <li key={person.email} className="py-2 text-sm">
          <WithFace name={person.name} who={personKey({ email: person.email })}><span className="block truncate text-wt-text">{person.name}</span>
          <span className="block truncate text-xs text-wt-text-muted">{person.email}</span></WithFace>
        </li>
      )}
    />
  );
}
