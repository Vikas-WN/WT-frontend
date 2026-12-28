"use client";

import { useEffect, useRef, useState } from "react";

import { ANNOUNCEMENT_COPY as COPY, ANNOUNCEMENT_POSTER_ROLES } from "@/constants/announcements";
import { useAuth } from "@/context/AuthContext";
import { useAnnouncementsFeed, useManagedAnnouncements, useMarkAnnouncementRead, useUnreadAnnouncements, useUpdateAnnouncement } from "@/hooks/announcements/useAnnouncements";
import { useListFilters } from "@/hooks/useListFilters";
import type { Announcement } from "@/types/announcement";

type Tab = "feed" | "posted";

/** The lists, the open announcement and what this person may do. `linkedId` comes from a notification's link. */
export function useAnnouncementsPage(linkedId: number | null) {
  const { user } = useAuth();
  const canPost = ANNOUNCEMENT_POSTER_ROLES.some((role) => (user?.roles ?? []).includes(role));
  // Which list is showing, and what is open on top of it.
  const [tab, setTab] = useState<Tab>("feed");
  const [open, setOpen] = useState<Announcement | null>(null);
  const [linkClosed, setLinkClosed] = useState(false);
  const [votesOf, setVotesOf] = useState<number | null>(null);
  const [composing, setComposing] = useState(false);
  const filters = useListFilters();
  const showingPosted = tab === "posted" && canPost;

  const feed = useAnnouncementsFeed(filters.params);
  const linked = useAnnouncementsFeed({ id: linkedId ?? undefined }, linkedId !== null);
  const posted = useManagedAnnouncements(showingPosted, filters.params);
  const unread = useUnreadAnnouncements().data ?? 0;
  const markRead = useMarkAnnouncementRead();
  const update = useUpdateAnnouncement();

  // Arriving from a notification: mark the announcement it points at as read, once.
  const target = linkedId === null ? undefined : linked.data?.items.find((item) => item.id === linkedId);
  const marked = useRef(false);
  useEffect(() => {
    if (!target || marked.current) return;
    marked.current = true;
    if (!target.is_read) markRead.mutate(target.id);
  }, [target, markRead]);

  const query = showingPosted ? posted : feed;
  const items = query.data?.items ?? [];
  const chosen = open ?? (linkClosed ? null : (target ?? null));

  return {
    canPost,
    tab: showingPosted ? "posted" : "feed",
    tabs: canPost ? [{ value: "feed", label: unread > 0 ? `${COPY.tabFeed} (${unread})` : COPY.tabFeed }, { value: "posted", label: COPY.tabPosted }] : [],
    setTab: (next: string) => {
      setTab(next === "posted" ? "posted" : "feed");
      filters.clear();
    },
    filters,
    query,
    items,
    linkGone: linkedId !== null && linked.isSuccess && !linked.isPlaceholderData && !target,
    /** The open one as the list knows it now, so a vote shows at once. */
    reading: chosen ? ([...items, ...(linked.data?.items ?? [])].find((item) => item.id === chosen.id) ?? chosen) : null,
    read: (item: Announcement) => {
      setOpen(item);
      if (!showingPosted && !item.is_read) markRead.mutate(item.id);
    },
    closeReading: () => {
      setOpen(null);
      setLinkClosed(true);
    },
    votesOf,
    setVotesOf,
    composing,
    setComposing,
    update: update.mutate,
    updating: update.isPending,
  };
}
