"use client";

import { useState } from "react";

import { ANNOUNCEMENT_POSTER_ROLES } from "@/constants/announcements";
import { EVENT_COPY as COPY } from "@/constants/events";
import { useAuth } from "@/context/AuthContext";
import { useEvents, useRsvp, useUpdateEvent } from "@/hooks/events/useEvents";
import { useListFilters } from "@/hooks/useListFilters";
import type { AppEvent, RsvpChoice } from "@/types/event";

type Tab = "upcoming" | "past" | "organising";

const EMPTY: Record<Tab, { title: string; description: string }> = {
  upcoming: { title: COPY.emptyUpcomingTitle, description: COPY.emptyUpcomingDescription },
  past: { title: COPY.emptyPastTitle, description: COPY.emptyPastDescription },
  organising: { title: COPY.emptyOrganisingTitle, description: COPY.emptyOrganisingDescription },
};

/** The lists, the open event and what this person may do. `linkedId` comes from a notification's link. */
export function useEventsPage(linkedId: number | null) {
  const { user } = useAuth();
  const canCreate = ANNOUNCEMENT_POSTER_ROLES.some((role) => (user?.roles ?? []).includes(role));
  // Which list is showing, and what is open on top of it.
  const [tab, setTab] = useState<Tab>("upcoming");
  const [open, setOpen] = useState<AppEvent | null>(null);
  const [linkClosed, setLinkClosed] = useState(false);
  const [dialog, setDialog] = useState<"new" | "sync" | null>(null);
  const filters = useListFilters();
  const { q, category, page, size } = filters.params;

  const query = useEvents({ q, eventType: category, page, size, includePast: tab === "past", organising: tab === "organising" });
  const linked = useEvents({ id: linkedId ?? undefined }, linkedId !== null);
  const rsvp = useRsvp();
  const update = useUpdateEvent();

  const items = query.data?.items ?? [];
  const target = linkedId === null ? undefined : linked.data?.items.find((item) => item.id === linkedId);
  const chosen = open ?? (linkClosed ? null : (target ?? null));

  return {
    canCreate,
    tab,
    organising: tab === "organising",
    tabs: [{ value: "upcoming", label: COPY.tabUpcoming }, { value: "past", label: COPY.tabPast }, ...(canCreate ? [{ value: "organising", label: COPY.tabOrganising }] : [])],
    setTab: (next: string) => {
      setTab(next as Tab);
      filters.clear();
    },
    filters,
    query,
    items,
    empty: EMPTY[tab],
    linkGone: linkedId !== null && linked.isSuccess && !linked.isPlaceholderData && !target,
    /** The open one as the server knows it now, so an answer shows at once. */
    reading: chosen ? ([...items, ...(linked.data?.items ?? [])].find((item) => item.id === chosen.id) ?? chosen) : null,
    read: setOpen,
    closeReading: () => {
      setOpen(null);
      setLinkClosed(true);
    },
    dialog,
    setDialog,
    actions: {
      busy: rsvp.isPending || update.isPending,
      onRsvp: (id: number, response: RsvpChoice) => rsvp.mutate({ id, response }),
      onCancel: (event: AppEvent) => update.mutate({ id: event.id, payload: { is_cancelled: !event.is_cancelled } }),
    },
  };
}
