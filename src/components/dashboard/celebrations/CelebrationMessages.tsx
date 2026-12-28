"use client";

import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { Button } from "@/components/ui/button";
import { CELEBRATION_COPY, CELEBRATION_DIALOG_COPY as COPY } from "@/constants/celebrationPosts";
import type { CelebrationMessage } from "@/types/celebrationPosts";

interface CelebrationMessagesProps {
  messages: CelebrationMessage[];
  waitingFor: string[];
  editing: CelebrationMessage | null;
  /** Only for HR: correct someone's message, or go back to their own. */
  onEdit?: (message: CelebrationMessage | null) => void;
}

/** What the other managers wrote. All of it goes out in one post. */
export function CelebrationMessages({ messages, waitingFor, editing, onEdit }: CelebrationMessagesProps) {
  return (
    <div className="divide-y divide-wt-border">
      {messages.map((one) => {
        const open = editing?.author_id === one.author_id;
        return (
          <div key={one.author_id} className="flex items-start gap-3 py-2 text-sm">
            <PersonFace name={one.name} who={personKey({ userId: one.author_id })} />
            <div className="min-w-0 flex-1">
              <p className="font-medium text-wt-text">{one.name}</p>
              <p className="mt-0.5 whitespace-pre-line text-wt-text-muted">{one.words}</p>
            </div>
            {onEdit ? <Button size="sm" variant="ghost" onClick={() => onEdit(open ? null : one)}>{open ? COPY.stopEditing : COPY.edit}</Button> : null}
          </div>
        );
      })}
      {waitingFor.length > 0 ? <p className="py-2 text-xs text-wt-text-muted">{CELEBRATION_COPY.waitingFor(waitingFor)}</p> : null}
    </div>
  );
}
