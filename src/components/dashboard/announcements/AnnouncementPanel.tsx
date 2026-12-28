import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { AnnouncementCategoryBadge } from "@/components/dashboard/announcements/AnnouncementRows";
import { PollTally } from "@/components/dashboard/announcements/PollTally";
import { PollVoteBlock } from "@/components/dashboard/announcements/PollVoteBlock";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { ANNOUNCEMENT_COPY as COPY } from "@/constants/announcements";
import type { Announcement } from "@/types/announcement";
import { formatApiDateTimeDisplay } from "@/utils/apiDate";

/** The reading view: the whole message, and its poll. My own posts show the tally instead of the vote. */
export function AnnouncementPanel({ announcement, posted = false, onClose }: { announcement: Announcement; posted?: boolean; onClose: () => void }) {
  const { poll } = announcement;
  return (
    <SidePanel open width="lg" title={announcement.title} description={<WithFace name={announcement.created_by.name} who={personKey({ email: announcement.created_by.email })} size="xs">{announcement.created_by.name} · {formatApiDateTimeDisplay(announcement.created_at)}</WithFace>} onClose={onClose}>
      <AnnouncementCategoryBadge category={announcement.category} />
      <p className="mt-2 whitespace-pre-wrap break-words text-base leading-relaxed text-wt-text">{announcement.body}</p>
      {announcement.expires_on ? <p className="mt-4 text-xs text-wt-text-muted">{COPY.hiddenAfter(announcement.expires_on)}</p> : null}
      {poll ? (
        <section className="mt-6 border-t border-wt-border pt-4">
          {posted ? <><h3 className="mb-3 text-sm font-semibold text-wt-text">{poll.question}</h3><PollTally poll={poll} /></> : <PollVoteBlock announcementId={announcement.id} poll={poll} />}
        </section>
      ) : null}
    </SidePanel>
  );
}
