import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import type { ReactNode } from "react";

import { Pager, usePaged } from "@/components/dashboard/pulse/shared/Pager";
import { SectionHeading } from "@/components/dashboard/pulse/shared/SectionHeading";
import { ROWS_PANE_CLASS } from "@/components/dashboard/pulse/shared/choiceStyle";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { Button } from "@/components/ui/button";
import { dueCount, reminderState } from "@/utils/pulse/reminders";

interface WaitingPerson {
  id: number;
  name: string;
  last_reminded_at: string | null;
}

interface WaitingListProps<T extends WaitingPerson> {
  title: string;
  description: ReactNode;
  people: readonly T[];
  month: string;
  /** "Now" for the reminder cooldowns. */
  now: number;
  /** The line under the name. */
  detail: (person: T) => ReactNode;
  emptyTitle: string;
  emptyDescription?: string;
  onRemindAll: () => void;
  onNudge: (person: T) => void;
}

/** The people a month is waiting on, each with a nudge that is off (and says why) for 12 hours after the last one. */
export function WaitingList<T extends WaitingPerson>({ title, description, people, month, now, detail, emptyTitle, emptyDescription, onRemindAll, onNudge }: WaitingListProps<T>) {
  const pages = usePaged(people as T[], 8, [month]);
  const due = dueCount(people as T[], now);
  return (
    <section aria-label={title} className="min-w-0 space-y-3">
      <SectionHeading
        title={<>{title} <span className="font-normal tabular-nums text-wt-text-muted">{people.length}</span></>}
        description={description}
        actions={people.length > 0 ? (
          <Button type="button" variant="outline" onClick={onRemindAll} disabled={due === 0} title={due === 0 ? "Everyone here was reminded in the last 12 hours" : undefined}>
            {due === people.length ? "Remind all" : `Remind ${due} of ${people.length}`}
          </Button>
        ) : null}
      />
      {people.length === 0 ? (
        <EmptyState variant="inline" title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className={ROWS_PANE_CLASS}>
          <ul className="divide-y divide-wt-border">
            {pages.pageItems.map((person) => {
              const reminder = reminderState(person.last_reminded_at, now);
              const name = person.name.split("|")[0].trim();
              return (
                <li key={person.id} className="flex items-center gap-3 px-4 py-2">
                  <PersonFace name={name} who={personKey({ userId: person.id })} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-wt-text">{name}</span>
                    <span className="block text-xs text-wt-text-muted">{detail(person)}{reminder.last ? <>, {reminder.last}</> : null}</span>
                  </span>
                  <Button type="button" variant="ghost" size="sm" disabled={!reminder.canNudge} onClick={() => onNudge(person)} aria-label={`Nudge ${name}`} title={reminder.waitHint ?? "Send an in-app notification and an email"}>
                    Nudge
                  </Button>
                </li>
              );
            })}
          </ul>
          <Pager {...pages} className="px-4 py-2" />
        </div>
      )}
    </section>
  );
}
