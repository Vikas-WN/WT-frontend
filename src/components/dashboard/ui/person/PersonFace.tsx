"use client";

import type { SyntheticEvent } from "react";

import { endpoints } from "@/api/endpoints";
import { FaceCircle, type FaceSize } from "@/components/dashboard/ui/person/FaceCircle";
import { PersonDetails } from "@/components/dashboard/ui/person/PersonDetails";
import { Popover, PopoverContent, PopoverPortal, PopoverPositioner, PopoverTrigger } from "@/components/ui/popover";
import { PERSON_COPY as COPY } from "@/constants/person";
import { usePerson } from "@/hooks/people/usePerson";
import { cn } from "@/lib/utils";
import { plainPersonName } from "@/utils/person";

// A row that opens something on a click must not do so when the face or its card is clicked.
const keepHere = (event: SyntheticEvent) => event.stopPropagation();

export interface PersonFaceProps {
  name: string;
  /** From `personKey`. Without it there are only initials. */
  who?: string;
  size?: FaceSize;
  /** False inside a button, link or label: a control can't hold another one. */
  card?: boolean;
  className?: string;
}

/** Someone's photo or initials. One click shows who they are. */
export function PersonFace({ name, who = "", size = "sm", card = true, className }: PersonFaceProps) {
  const { data: person } = usePerson(who);
  const photo = person?.has_photo ? endpoints.chat.personPhoto(person.user_id) : null;
  if (!card || !who) return <FaceCircle name={name} photo={photo} size={size} className={className} />;
  return (
    <Popover>
      <PopoverTrigger type="button" aria-label={COPY.open(plainPersonName(name))} onClick={keepHere} className={cn("inline-flex size-fit shrink-0 self-center items-center justify-center rounded-full outline-none transition-shadow hover:ring-2 hover:ring-wt-border-hi focus-visible:ring-2 focus-visible:ring-wt-brand", className)}>
        <FaceCircle name={name} photo={photo} size={size} />
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverPositioner side="bottom" align="start" sideOffset={6}>
          <PopoverContent className="w-72 p-4 text-left text-sm font-normal" onClick={keepHere}>
            <PersonDetails name={name} who={who} photo={photo} />
          </PopoverContent>
        </PopoverPositioner>
      </PopoverPortal>
    </Popover>
  );
}
