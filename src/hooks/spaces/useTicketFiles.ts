"use client";

import { useState, type DragEvent } from "react";

import { TICKET_COPY as COPY, TICKET_FILE_PROBLEM, TICKET_LIMITS } from "@/constants/spaces";
import type { ChangeTicket } from "@/hooks/spaces/useTickets";
import { showErrorToast } from "@/lib/toast";
import { spaceService } from "@/services/space.service";
import type { Space, Ticket } from "@/types/space";
import { sortFiles } from "@/utils/ticketFiles";

const holdsFiles = (event: DragEvent) => event.dataTransfer.types.includes("Files");

/** Adding files to a ticket: chosen, or dropped on it. */
export function useTicketFiles(space: Space, ticket: Ticket, change: ChangeTicket, teamOnly: boolean) {
  // The names of the files on their way, and whether files are held over the ticket.
  const [sending, setSending] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  const room = TICKET_LIMITS.files - ticket.file_list.length - sending.length;

  function add(files: readonly File[]) {
    const { good, problems, tooMany } = sortFiles(files, room);
    for (const problem of problems) showErrorToast(TICKET_FILE_PROBLEM[problem.why](problem.name, problem.most ?? 0));
    if (tooMany) showErrorToast(COPY.tooManyFiles(TICKET_LIMITS.files));
    setSending((names) => [...names, ...good.map((file) => file.name)]);
    for (const file of good) {
      const arrived = () => setSending((names) => names.filter((_, index) => index !== names.indexOf(file.name)));
      // Its own promise: with several files the callbacks of `mutate` run only for the last one. The hook shows what failed.
      change.mutateAsync(() => spaceService.addFile(space.key, ticket.number, file, teamOnly)).then(arrived, arrived);
    }
  }

  const drop = {
    onDragOver: (event: DragEvent) => {
      if (!holdsFiles(event)) return;
      event.preventDefault();
      setOver(true);
    },
    onDragLeave: (event: DragEvent<HTMLElement>) => {
      if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) setOver(false);
    },
    onDrop: (event: DragEvent) => {
      if (!holdsFiles(event)) return;
      event.preventDefault();
      setOver(false);
      add([...event.dataTransfer.files]);
    },
  };
  return { sending, over, room, add, drop };
}
