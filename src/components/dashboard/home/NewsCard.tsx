"use client";

import Link from "next/link";
import type { UseQueryResult } from "@tanstack/react-query";

import { CardBody, CardEmpty, CardList, HomeCard } from "@/components/dashboard/home/HomeCard";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { ANNOUNCEMENT_CATEGORY_OPTIONS, categoryLabel } from "@/constants/contentCategories";
import { EVENT_TYPE_OPTIONS } from "@/constants/events";
import { HOME_NEWS_COPY as COPY, HOME_NEWS_MAX_ROWS } from "@/constants/homeCards";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { HomeNewsItem, HomeUpdate } from "@/hooks/dashboard/useHomeUpdates";
import type { RsvpChoice } from "@/types/event";
import { formatEventRange, parseApiDateTime } from "@/utils/eventTime";
import { formatShortRange } from "@/utils/shortDateRange";

const RSVP_TEXT: Record<RsvpChoice, string> = { GOING: COPY.going, MAYBE: COPY.maybe, NOT_GOING: COPY.notGoing };
const LINK_CLASS = "text-xs font-medium text-wt-text-muted hover:text-wt-brand";

function describe(item: HomeNewsItem) {
  if (item.kind === "announcement") {
    const { announcement } = item;
    const posted = parseApiDateTime(announcement.created_at);
    return {
      title: announcement.title,
      href: `${DASHBOARD_ROUTES.announcements}?announcementId=${announcement.id}`,
      meta: [categoryLabel(ANNOUNCEMENT_CATEGORY_OPTIONS, announcement.category), posted ? formatShortRange(posted, posted) : ""],
      isNew: !announcement.is_read,
    };
  }
  const { event } = item;
  return {
    title: event.title,
    href: `${DASHBOARD_ROUTES.events}?eventId=${event.id}`,
    meta: [EVENT_TYPE_OPTIONS.find((option) => option.value === event.event_type)?.label ?? COPY.event, formatEventRange(event.start_time, event.end_time), event.my_response ? RSVP_TEXT[event.my_response] : ""],
    isNew: false,
  };
}

function NewsRow({ item }: { item: HomeNewsItem }) {
  const { title, href, meta, isNew } = describe(item);
  return (
    <li className="py-2">
      <div className="flex items-center gap-2">
        <Link href={href} className="min-w-0 truncate text-sm font-medium text-wt-text hover:text-wt-brand hover:underline">{title}</Link>
        {isNew ? <WtStatusBadge tone="info" className="shrink-0">{COPY.isNew}</WtStatusBadge> : null}
      </div>
      <p className="text-xs text-wt-text-muted">{meta.filter(Boolean).join(" · ")}</p>
    </li>
  );
}

/** Announcements and upcoming events, one line each. */
export function NewsCard({ query, items }: { query: UseQueryResult<HomeUpdate[]>; items: readonly HomeNewsItem[] }) {
  return (
    <HomeCard
      title={COPY.title}
      headerRight={
        <span className="flex gap-4">
          <Link href={DASHBOARD_ROUTES.announcements} className={LINK_CLASS}>{COPY.announcements}</Link>
          <Link href={DASHBOARD_ROUTES.events} className={LINK_CLASS}>{COPY.events}</Link>
        </span>
      }
    >
      <CardBody query={query}>
        {() => (items.length === 0 ? <CardEmpty text={COPY.empty} /> : <CardList>{items.slice(0, HOME_NEWS_MAX_ROWS).map((item) => <NewsRow key={item.key} item={item} />)}</CardList>)}
      </CardBody>
    </HomeCard>
  );
}
