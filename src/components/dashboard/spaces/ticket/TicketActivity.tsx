"use client";

import { useState } from "react";

import { TicketComments } from "@/components/dashboard/spaces/ticket/TicketComments";
import { TicketHistory } from "@/components/dashboard/spaces/ticket/TicketHistory";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { TICKET_COPY as COPY } from "@/constants/spaces";
import type { ChangeTicket } from "@/hooks/spaces/useTickets";
import type { Space, Ticket } from "@/types/space";

/** What people say about a ticket, and what they did with it. */
export function TicketActivity({ space, ticket, canWrite, change }: { space: Space; ticket: Ticket; canWrite: boolean; change: ChangeTicket }) {
  // UI state: comments or history.
  const [shown, setShown] = useState("comments");
  const count = ticket.comment_list.length;
  return (
    <section aria-label={COPY.activity} className="border-t border-wt-border pt-5">
      <SegmentedTabs className="mb-4" label={COPY.activity} value={shown} onChange={setShown} options={[{ value: "comments", label: count > 0 ? `${COPY.comments} (${count})` : COPY.comments }, { value: "history", label: COPY.history }]} />
      {/* Hidden, not removed: a comment being written stays as it is. */}
      <div hidden={shown !== "comments"}><TicketComments space={space} ticket={ticket} canWrite={canWrite} change={change} /></div>
      {shown === "history" ? <TicketHistory ticket={ticket} /> : null}
    </section>
  );
}
