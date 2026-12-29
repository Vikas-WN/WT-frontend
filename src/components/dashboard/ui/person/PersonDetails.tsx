"use client";

import { IdCard, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { FaceCircle } from "@/components/dashboard/ui/person/FaceCircle";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PERSON_COPY as COPY } from "@/constants/person";
import { DASHBOARD_ROUTES, employeeDirectoryProfilePath } from "@/constants/routes";
import { useAuth } from "@/context/AuthContext";
import { useChatMembership } from "@/hooks/chat/useChatActions";
import { usePerson } from "@/hooks/people/usePerson";
import type { PersonCard } from "@/types/person";
import { nameWithYou, personKey, plainPersonName } from "@/utils/person";

function Actions({ person, isMe }: { person: PersonCard; isMe: boolean }) {
  const router = useRouter();
  const { openDm } = useChatMembership();
  const write = () => openDm.mutate(person.user_id, { onSuccess: (id) => router.push(`${DASHBOARD_ROUTES.chat}?c=${id}`) });
  if (isMe && !person.emp_id) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2 border-t border-wt-border pt-3">
      {isMe ? null : <Button type="button" size="sm" variant="outline" disabled={openDm.isPending} onClick={write}><MessageCircle aria-hidden />{COPY.message}</Button>}
      {person.emp_id ? <Button size="sm" variant="outline" nativeButton={false} render={<Link href={employeeDirectoryProfilePath(person.emp_id)} />}><IdCard aria-hidden />{COPY.record}</Button> : null}
    </div>
  );
}

/** The card behind a face. The email is only there when the screen had it already. */
export function PersonDetails({ name, who, photo }: { name: string; who: string; photo: string | null }) {
  const { user } = useAuth();
  const me = usePerson(personKey({ email: user?.email }));
  const { data: person, isPending, isError } = usePerson(who);
  const isMe = person !== undefined && person !== null && person.user_id === me.data?.user_id;
  const about = [person?.job_title, person?.department].filter(Boolean).join(" · ");
  const line = isError ? COPY.failed : person ? about || COPY.noDetails : COPY.unknown;
  return (
    <>
      <div className="flex items-center gap-3">
        <FaceCircle name={name} photo={photo} size="lg" />
        <div className="min-w-0">
          <p className="font-semibold text-wt-text [overflow-wrap:anywhere]">{nameWithYou(plainPersonName(person?.name ?? name), isMe)}</p>
          {isPending ? <Skeleton role="status" aria-label={COPY.loading} className="mt-1 h-4 w-32" /> : <p className="text-xs text-wt-text-muted">{line}</p>}
          {who.includes("@") ? <a href={`mailto:${who}`} className="text-xs text-wt-brand hover:underline [overflow-wrap:anywhere]">{who}</a> : null}
        </div>
      </div>
      {person ? <Actions person={person} isMe={isMe} /> : null}
    </>
  );
}
