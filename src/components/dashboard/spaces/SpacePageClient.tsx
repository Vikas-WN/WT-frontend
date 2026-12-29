"use client";

import Link from "next/link";

import { ApiError } from "@/api/error";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { BacklogView } from "@/components/dashboard/spaces/backlog/BacklogView";
import { SpaceBoardView } from "@/components/dashboard/spaces/board/SpaceBoardView";
import { ReportsView } from "@/components/dashboard/spaces/reports/ReportsView";
import { SpaceClientView } from "@/components/dashboard/spaces/SpaceFace";
import { SpaceHeader } from "@/components/dashboard/spaces/SpaceHeader";
import { SpaceMe } from "@/components/dashboard/spaces/SpaceName";
import { SpacePeople } from "@/components/dashboard/spaces/SpacePeople";
import { SpaceToolbar } from "@/components/dashboard/spaces/SpaceToolbar";
import { TicketList } from "@/components/dashboard/spaces/TicketList";
import { SpaceSettings } from "@/components/dashboard/spaces/settings/SpaceSettings";
import { CreateTicketDialog } from "@/components/dashboard/spaces/ticket/CreateTicketDialog";
import { TicketPanel } from "@/components/dashboard/spaces/ticket/TicketPanel";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { SPACE_COPY as COPY } from "@/constants/spaces";
import { useSpacePage } from "@/hooks/spaces/useSpacePage";

/** One space: its board, backlog, list, reports, people and settings, with the open ticket over them. */
export function SpacePageClient({ spaceKey }: { spaceKey: string }) {
  const page = useSpacePage(spaceKey);
  // Deleted, or I was taken off it, while this page was open: what was loaded before isn't shown any longer.
  const gone = page.space.error instanceof ApiError && page.space.error.status === 404;
  const space = gone ? undefined : page.space.data;

  if (!space) {
    return (
      <DashboardPageShell>
        {page.space.isError
          ? <EmptyState title={COPY.notFound} description={COPY.notFoundHint} action={<Button variant="outline" nativeButton={false} render={<Link href={DASHBOARD_ROUTES.spaces} />}>{COPY.back}</Button>} />
          : <TableRowsSkeleton rows={6} />}
      </DashboardPageShell>
    );
  }

  const withTickets = page.view === "board" || page.view === "backlog" || page.view === "list";
  return (
    <SpaceMe value={space.me}>
      <SpaceClientView value={space.as_client ? space.key : null}>
      <DashboardPageShell>
        <SpaceHeader space={space} page={page} />
        {withTickets ? <SpaceToolbar space={space} page={page} /> : null}
        {page.view === "board" && page.board ? <SpaceBoardView key={`board ${page.board.id}`} space={space} board={page.board} page={page} /> : null}
        {page.view === "backlog" ? <BacklogView space={space} page={page} /> : null}
        {page.view === "reports" ? <ReportsView space={space} page={page} /> : null}
        {page.view === "list" ? <TicketList space={space} page={page} /> : null}
        {page.view === "people" ? <SpacePeople space={space} isAdmin={page.isAdmin} /> : null}
        {page.view === "settings" ? <SpaceSettings space={space} /> : null}
        {/* Two dialogs can't be open at once: the ticket steps aside while one below it is written, and comes back. */}
        {page.ticket && !page.starting ? <TicketPanel key={`ticket ${page.ticket}`} space={space} number={page.ticket} page={page} /> : null}
        {page.starting ? <CreateTicketDialog space={space} start={page.starting} onClose={page.stopStarting} onOpen={page.openTicket} /> : null}
      </DashboardPageShell>
      </SpaceClientView>
    </SpaceMe>
  );
}
