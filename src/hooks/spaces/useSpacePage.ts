"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { SPACE_VIEWS, type SpaceView } from "@/constants/spaces";
import { useSpaceLive } from "@/hooks/spaces/useSpaceLive";
import { useSpace } from "@/hooks/spaces/useSpaces";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import type { TicketFilter } from "@/types/space";
import { EMPTY_TICKET_FILTER } from "@/utils/spaces";

/** What a new ticket starts with, depending on where "New ticket" was pressed. */
export interface TicketStart {
  status?: number;
  parent?: number;
  subtask?: boolean;
  sprint?: number | null;
}

/** The address holds the view, the board and the open ticket, because notifications and copied links lead there. */
export function useSpacePage(spaceKey: string) {
  const router = useRouter();
  const pathname = usePathname();
  const url = useSearchParams();
  const space = useSpace(spaceKey);
  const { live, viewers } = useSpaceLive(spaceKey, space.data?.revision);

  // UI state: the filter, and the dialog for a new ticket with what it starts with.
  const [filter, setFilter] = useState<TicketFilter>(EMPTY_TICKET_FILTER);
  const [starting, setStarting] = useState<TicketStart | null>(null);
  const q = useSearchTerm(filter.q);

  const go = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(url.toString());
    for (const [name, value] of Object.entries(changes)) {
      if (value === null) next.delete(name);
      else next.set(name, value);
    }
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const views = SPACE_VIEWS.filter((view) => !view.adminOnly || space.data?.role === "ADMIN");
  const boards = space.data?.boards ?? [];

  return {
    space,
    live,
    viewers,
    views,
    view: views.find((view) => view.value === url.get("view"))?.value ?? "board",
    board: boards.find((board) => board.id === Number(url.get("board"))) ?? boards[0],
    ticket: Number(url.get("ticket")) || null,
    filter,
    /** The filter as it is asked for: the search waits until typing pauses. */
    asked: { ...filter, q },
    canWrite: space.data !== undefined && space.data.role !== "VIEWER",
    /** Sprints, estimates and the order of work belong to the project's team. */
    canPlan: space.data !== undefined && space.data.role !== "VIEWER" && !space.data.as_client,
    isAdmin: space.data?.role === "ADMIN",
    starting,
    setFilter,
    setView: (view: SpaceView) => go({ view: view === "board" ? null : view }),
    setBoard: (id: number) => go({ board: String(id), view: null }),
    openTicket: (number: number) => go({ ticket: String(number) }),
    closeTicket: () => go({ ticket: null }),
    start: (from: TicketStart = {}) => setStarting(from),
    stopStarting: () => setStarting(null),
  };
}

export type SpacePage = ReturnType<typeof useSpacePage>;
