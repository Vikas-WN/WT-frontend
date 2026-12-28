import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { Pin } from "lucide-react";

import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { ANNOUNCEMENT_COPY as COPY, POLL_COPY } from "@/constants/announcements";
import { ANNOUNCEMENT_CATEGORY_OPTIONS, categoryLabel } from "@/constants/contentCategories";
import { cn } from "@/lib/utils";
import type { Announcement, AnnouncementCategory } from "@/types/announcement";
import { formatApiDateDisplay } from "@/utils/apiDate";

/** The category, unless it is the everyday one. */
export function AnnouncementCategoryBadge({ category }: { category: AnnouncementCategory }) {
  if (category === "GENERAL") return null;
  const tone = ANNOUNCEMENT_CATEGORY_OPTIONS.find((option) => option.value === category)?.tone;
  return <WtStatusBadge tone={tone}>{categoryLabel(ANNOUNCEMENT_CATEGORY_OPTIONS, category)}</WtStatusBadge>;
}

/** What was sent to me, newest first: unread ones stand out, and a click opens the reading view. */
export function AnnouncementRows({ items, onOpen }: { items: Announcement[]; onOpen: (item: Announcement) => void }) {
  return (
    <ul className="wt-flush divide-y divide-wt-border">
      {items.map((item) => (
        <li key={item.id} onClick={() => onOpen(item)} className="flex cursor-pointer gap-3 px-4 py-3 hover:bg-wt-surface-2">
          <span aria-hidden className={cn("mt-1.5 size-2 shrink-0 rounded-full", item.is_read ? "bg-transparent" : "bg-wt-brand")} />
          <div className="min-w-0 flex-1 text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                <button type="button" className={cn("min-h-6 text-left text-wt-text hover:underline", item.is_read ? "font-medium" : "font-semibold")}>
                  {item.title}{item.is_read ? null : <span className="sr-only"> ({COPY.unread})</span>}
                </button>
                <AnnouncementCategoryBadge category={item.category} />
                {item.is_pinned ? <span className="inline-flex items-center gap-1 text-xs text-wt-text-muted"><Pin className="size-3" aria-hidden />{COPY.pinned}</span> : null}
                {item.poll ? <WtStatusBadge tone={item.poll.closed || item.poll.my_option_ids.length > 0 ? "neutral" : "info"}>{item.poll.closed ? POLL_COPY.closed : item.poll.my_option_ids.length > 0 ? POLL_COPY.voted : POLL_COPY.voteNow}</WtStatusBadge> : null}
              </div>
              <span className="shrink-0 whitespace-nowrap text-xs tabular-nums text-wt-text-muted">{formatApiDateDisplay(item.created_at)}</span>
            </div>
            <p className="mt-0.5 line-clamp-1 break-words text-wt-text-muted">{item.body}</p>
            <WithFace name={item.created_by.name} who={personKey({ email: item.created_by.email })} size="xs" className="mt-1.5"><span className="block truncate text-xs text-wt-text-muted">{item.created_by.name}</span></WithFace>
          </div>
        </li>
      ))}
    </ul>
  );
}
