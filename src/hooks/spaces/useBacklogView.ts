"use client";

import { useState } from "react";

import { SPRINT_COPY as COPY } from "@/constants/spaces";
import type { SpacePage } from "@/hooks/spaces/useSpacePage";
import { useBacklog, usePlan } from "@/hooks/spaces/useSprints";
import { useTicketDrag } from "@/hooks/spaces/useTicketDrag";
import { useStableActions } from "@/hooks/useStableActions";
import type { PlanSection, Space, TicketCard } from "@/types/space";
import { placeAt, ticketName } from "@/utils/spaces";

export const sectionId = (section: Pick<PlanSection, "sprint_id">) => String(section.sprint_id ?? "backlog");

/** The open sprints and the backlog, and the ways to move a ticket between them. */
export function useBacklogView(space: Space, page: SpacePage) {
  const backlog = useBacklog(space.key, page.asked, page.live);
  const plan = usePlan(space.key, page.asked);
  // What a screen reader hears after a move, and the ticket that I dropped myself.
  const [said, setSaid] = useState("");
  const [dropped, setDropped] = useState<number | null>(null);
  const sections = backlog.data?.sections ?? [];
  const nameOf = (id: number | null) => space.sprints.find((sprint) => sprint.id === id)?.name ?? COPY.backlog;

  function place(card: TicketCard, to: string, index: number) {
    const section = sections.find((one) => sectionId(one) === to);
    if (!section) return;
    const from = section.cards.findIndex((one) => one.number === card.number);
    if (from >= 0 && (index === from || index === from + 1)) return; // where it was
    setSaid("");
    plan.mutate(
      { tickets: [card.number], sprint_id: section.sprint_id, ...placeAt(section.cards, index, card.number) },
      { onSuccess: () => setSaid(COPY.moved(ticketName(space.key, card.number), nameOf(section.sprint_id))), onError: () => setSaid(COPY.failed) },
    );
  }

  const drag = useTicketDrag((card, spot) => {
    setDropped(card.number);
    place(card, spot.list, spot.index);
  });
  const actions = useStableActions({
    open: page.openTicket,
    lift: drag.lift,
    stop: drag.stop,
    place: (card: TicketCard, to: string, index: number) => {
      setDropped(null);
      place(card, to, index);
    },
  });
  return { backlog, sections, said, dropped, drag, actions, nameOf };
}

export type BacklogApi = ReturnType<typeof useBacklogView>;
