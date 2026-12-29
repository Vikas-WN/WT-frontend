"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { SPACE_QUERY_KEYS, SPACES_LIVE_LEAVE_MS } from "@/constants/spaces";
import { follow, putOnBoards } from "@/hooks/spaces/spaceNews";
import { followSpace } from "@/lib/spaceStream";
import { spaceService } from "@/services/space.service";
import type { SpaceViewers, Ticket, TicketCard } from "@/types/space";
import type { StreamEvent } from "@/utils/spaceLive";

const NOBODY: SpaceViewers = { count: 0, people: [] };

/**
 * Keeps an open space up to date: what others change comes in by itself, a moment later. Only while the page is in view.
 * What can't be decided here is asked for again, spread over a while when many people are looking.
 */
export function useSpaceLive(key: string, revision: number | undefined) {
  const client = useQueryClient();
  // From outside React: whether the connection is there, and who else has the space open.
  const [live, setLive] = useState(false);
  const [viewers, setViewers] = useState<SpaceViewers>(NOBODY);
  const ready = revision !== undefined;

  // The connection lives outside React and ends with the page.
  useEffect(() => {
    if (!ready) return;
    const here = follow(key, revision);
    if (here.news.known === 0) here.news.restart(revision);
    const timers = new Map<string, ReturnType<typeof setTimeout>>();
    let count = 0;
    let leaving: ReturnType<typeof setTimeout> | undefined;
    let unfollow: (() => void) | undefined;

    /** Asks for something again, once for all changes in the meantime. */
    const soon = (queryKey: readonly unknown[], within = Math.max(1_200, count * 6)) => {
      const name = JSON.stringify(queryKey);
      if (timers.has(name)) return;
      timers.set(name, setTimeout(() => {
        timers.delete(name);
        void client.invalidateQueries({ queryKey });
      }, 400 + Math.random() * within));
    };

    function onCards(cards: TicketCard[], at: number) {
      here.news.add(at, cards);
      putOnBoards(client, key, cards, at).forEach((queryKey) => soon(queryKey));
      soon(SPACE_QUERY_KEYS.searches(key));
      soon(SPACE_QUERY_KEYS.backlogs(key));
      for (const card of cards) {
        const open = client.getQueryData<Ticket>(SPACE_QUERY_KEYS.ticket(key, card.number));
        if (open && (open.version !== card.version || open.updated_at !== card.updated_at || open.comments !== card.comments || open.files !== card.files || open.subtasks !== card.subtasks || open.subtasks_done !== card.subtasks_done)) soon(SPACE_QUERY_KEYS.ticket(key, card.number), count * 3);
      }
    }

    function onEvent({ event, data }: StreamEvent) {
      const told: unknown = JSON.parse(data);
      switch (event) {
        case "cards": {
          const { cards, revision: at } = told as { cards: TicketCard[]; revision: number };
          onCards(cards, at);
          break;
        }
        case "people": {
          const now = told as SpaceViewers;
          count = now.count;
          setViewers(now);
          break;
        }
        case "setup":
        case "reload": {
          const { revision: at, spread } = told as { revision: number; spread: number };
          here.news.restart(at);
          if (event === "setup") soon(SPACE_QUERY_KEYS.space(key), spread);
          [SPACE_QUERY_KEYS.boards(key), SPACE_QUERY_KEYS.searches(key), SPACE_QUERY_KEYS.backlogs(key), SPACE_QUERY_KEYS.tickets(key)].forEach((queryKey) => soon(queryKey, spread));
          break;
        }
      }
    }

    const start = () => {
      unfollow ??= followSpace(key, {
        since: () => here.news.known,
        onEvent,
        onLive: (now) => { here.live = now; setLive(now); },
        renew: () => spaceService.get(key), // the API client renews the session on the way
      });
    };
    const stop = () => {
      unfollow?.();
      unfollow = undefined;
      here.live = false;
      setLive(false);
      setViewers(NOBODY);
    };
    /** A page out of sight needs no connection. A short look at another tab doesn't end it. */
    const look = () => {
      clearTimeout(leaving);
      if (document.visibilityState === "visible") start();
      else leaving = setTimeout(stop, SPACES_LIVE_LEAVE_MS);
    };
    look();
    document.addEventListener("visibilitychange", look);
    return () => {
      document.removeEventListener("visibilitychange", look);
      clearTimeout(leaving);
      timers.forEach((timer) => clearTimeout(timer));
      stop();
    };
    // The revision only says where to begin: a newer one comes over this same connection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, key, ready]);

  return { live, viewers };
}
