"use client";

import { Eye, EyeOff, Link2 } from "lucide-react";

import { useSpaceName } from "@/components/dashboard/spaces/SpaceName";
import { TicketChildren, TicketParent } from "@/components/dashboard/spaces/ticket/TicketChildren";
import { TicketActivity } from "@/components/dashboard/spaces/ticket/TicketActivity";
import { TicketDescription } from "@/components/dashboard/spaces/ticket/TicketDescription";
import { TicketFields } from "@/components/dashboard/spaces/ticket/TicketFields";
import { TicketFiles } from "@/components/dashboard/spaces/ticket/TicketFiles";
import { TicketTitle } from "@/components/dashboard/spaces/ticket/TicketTitle";
import { WorkTypeIcon } from "@/components/dashboard/spaces/WorkTypeIcon";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { Button } from "@/components/ui/button";
import { spaceHref } from "@/constants/routes";
import { SPACES_COPY, TICKET_COPY as COPY } from "@/constants/spaces";
import type { SpacePage } from "@/hooks/spaces/useSpacePage";
import { useChangeTicket, useTicket } from "@/hooks/spaces/useTickets";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { spaceService } from "@/services/space.service";
import type { Space } from "@/types/space";
import { ticketName } from "@/utils/spaces";

/** Everything about one ticket, beside the board it was opened from. */
export function TicketPanel({ space, number, page }: { space: Space; number: number; page: SpacePage }) {
  const ticket = useTicket(space.key, number);
  const change = useChangeTicket(space.key, number);
  const { canWrite } = page;
  const nameOf = useSpaceName();
  const name = ticketName(space.key, number);
  const data = ticket.data;
  const type = space.work_types.find((one) => one.id === data?.work_type_id);
  // Someone from the client changes the tickets they wrote; of the others only the status.
  const mayEdit = canWrite && (!space.as_client || data?.reporter.user_id === space.me);
  const watching = data?.watchers.some((person) => person.user_id === space.me) ?? false;

  const copyLink = () =>
    navigator.clipboard.writeText(`${window.location.origin}${spaceHref(space.key)}?ticket=${number}`).then(
      () => showSuccessToast(COPY.linkCopied),
      () => showErrorToast(SPACES_COPY.failed)
    );

  const footer = data ? (
    <>
      <Button variant="outline" size="sm" onClick={() => void copyLink()}><Link2 aria-hidden /> {COPY.copyLink}</Button>
      <Button variant="outline" size="sm" disabled={change.isPending} onClick={() => change.mutate(() => spaceService.watch(space.key, number, !watching))}>
        {watching ? <EyeOff aria-hidden /> : <Eye aria-hidden />} {watching ? COPY.unwatch : COPY.watch}
      </Button>
      <span title={data.watchers.map(nameOf).join(", ")} className="text-xs text-wt-text-muted">{COPY.watchers(data.watchers.length)}</span>
    </>
  ) : null;

  return (
    <SidePanel open width="xl" onClose={page.closeTicket} footer={footer} title={<span className="flex items-center gap-2 text-base"><WorkTypeIcon type={type} /> {name}</span>}>
      {ticket.isPending ? <FormFieldsSkeleton rows={6} /> : null}
      {ticket.isError && !data ? <EmptyState className="border-0" title={COPY.loadFailed} description={COPY.loadFailedHint} action={<Button variant="outline" onClick={() => void ticket.refetch()}>{SPACES_COPY.retry}</Button>} /> : null}
      {data ? (
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_16rem]">
          <div className="min-w-0 space-y-6">
            <div className="space-y-1.5">
              {data.parent ? <TicketParent space={space} parent={data.parent} onOpen={page.openTicket} /> : null}
              <TicketTitle title={data.title} canWrite={mayEdit} busy={change.isPending} onSave={(title) => change.mutate((version) => spaceService.updateTicket(space.key, number, version, { title }))} />
            </div>
            <TicketDescription space={space} ticket={data} canWrite={mayEdit} change={change} />
            <TicketChildren space={space} ticket={data} canWrite={canWrite} page={page} />
            <TicketFiles space={space} ticket={data} canWrite={canWrite} change={change} />
            <TicketActivity space={space} ticket={data} canWrite={canWrite} change={change} />
          </div>
          <TicketFields space={space} ticket={data} canWrite={canWrite} mayEdit={mayEdit} change={change} />
        </div>
      ) : null}
    </SidePanel>
  );
}
