"use client";

import { useState } from "react";

import { ANNOUNCEMENT_POSTER_ROLES } from "@/constants/announcements";
import { FORM_COPY as COPY, type FormStatusFilter } from "@/constants/forms";
import { useAuth } from "@/context/AuthContext";
import { useManagedForms, useMyForms } from "@/hooks/forms/useForms";
import { useListFilters } from "@/hooks/useListFilters";

type Tab = "to-fill" | "sent";
type Open = { kind: "fill" | "results"; id: number } | { kind: "new" };

/** The lists, the open form and what this person may do. `linkedId` comes from a notification's link. */
export function useFormsPage(linkedId: number | null) {
  const { user } = useAuth();
  const canSend = ANNOUNCEMENT_POSTER_ROLES.some((role) => (user?.roles ?? []).includes(role));
  // Which list is showing, its status filter, and what is open on top of it.
  const [tab, setTab] = useState<Tab>("to-fill");
  const [status, setStatus] = useState<FormStatusFilter>("all");
  const [open, setOpen] = useState<Open | null>(null);
  const [linkClosed, setLinkClosed] = useState(false);
  const filters = useListFilters();
  const showingSent = tab === "sent" && canSend;

  const mine = useMyForms({ ...filters.params, status });
  const sent = useManagedForms(showingSent, filters.params);
  const linked = useMyForms({ id: linkedId ?? undefined }, linkedId !== null);
  // Just the count for the tab.
  const todo = useMyForms({ status: "todo", size: 1 }).data?.total_elements ?? 0;

  const linkFound = linkedId !== null && Boolean(linked.data?.items.some((form) => form.id === linkedId));
  const opened: Open | null = open ?? (linkFound && !linkClosed ? { kind: "fill", id: linkedId } : null);
  const clear = () => {
    setStatus("all");
    filters.clear();
  };

  return {
    canSend,
    sent: showingSent,
    tab: showingSent ? "sent" : "to-fill",
    tabs: canSend ? [{ value: "to-fill", label: todo > 0 ? `${COPY.tabToFill} (${todo})` : COPY.tabToFill }, { value: "sent", label: COPY.tabSent }] : [],
    setTab: (next: string) => {
      setTab(next === "sent" ? "sent" : "to-fill");
      clear();
    },
    filters,
    clear,
    status,
    setStatus: (next: string) => {
      setStatus(next as FormStatusFilter);
      filters.setPage(0);
    },
    query: showingSent ? sent : mine,
    items: (showingSent ? sent : mine).data?.items ?? [],
    linkGone: linkedId !== null && linked.isSuccess && !linked.isPlaceholderData && !linkFound,
    opened,
    open: setOpen,
    close: () => {
      setOpen(null);
      setLinkClosed(true);
    },
  };
}
