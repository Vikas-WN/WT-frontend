"use client";

import { Archive, ArchiveRestore, MoreHorizontal, Pin, PinOff, Vote } from "lucide-react";

import { ReachMeter } from "@/components/audience/ReachMeter";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { ANNOUNCEMENT_COPY as COPY, POLL_COPY } from "@/constants/announcements";
import { describeAudience } from "@/constants/audience";
import { useCompactViewport } from "@/hooks/useCompactViewport";
import { cn } from "@/lib/utils";
import type { Announcement, AnnouncementUpdatePayload } from "@/types/announcement";
import { formatApiDateDisplay } from "@/utils/apiDate";

interface PostedProps {
  items: Announcement[];
  busy: boolean;
  onOpen: (item: Announcement) => void;
  onVotes: (id: number) => void;
  onUpdate: (id: number, payload: AnnouncementUpdatePayload) => void;
}

const sentTo = ({ audience }: Announcement) =>
  audience ? describeAudience(audience.scope, { departments: audience.departments.length, projects: audience.project_ids.length, users: audience.user_ids.length }) : "—";

function Actions({ item, busy, onVotes, onUpdate }: Omit<PostedProps, "items" | "onOpen"> & { item: Announcement }) {
  return (
    <div className="flex justify-end" onClick={(event) => event.stopPropagation()}>
      <Menu>
        <MenuTrigger render={<Button variant="ghost" size="icon-sm" disabled={busy} aria-label={COPY.more(item.title)} />}><MoreHorizontal aria-hidden /></MenuTrigger>
        <MenuContent>
          {item.poll ? <MenuItem onClick={() => onVotes(item.id)}><Vote aria-hidden />{POLL_COPY.whoVoted}</MenuItem> : null}
          <MenuItem onClick={() => onUpdate(item.id, { is_pinned: !item.is_pinned })}>{item.is_pinned ? <PinOff aria-hidden /> : <Pin aria-hidden />}{item.is_pinned ? COPY.unpin : COPY.pin}</MenuItem>
          <MenuItem onClick={() => onUpdate(item.id, { is_archived: !item.is_archived })}>{item.is_archived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}{item.is_archived ? COPY.unarchive : COPY.archive}</MenuItem>
        </MenuContent>
      </Menu>
    </div>
  );
}

function Title({ item }: { item: Announcement }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <button type="button" title={item.title} className={cn("min-h-6 min-w-0 truncate text-left font-medium hover:underline", item.is_archived ? "text-wt-text-muted" : "text-wt-text")}>{item.title}</button>
      {item.is_pinned ? <Pin className="size-3 shrink-0 text-wt-text-muted" role="img" aria-label={COPY.pinned} /> : null}
      {item.is_archived ? <WtStatusBadge>{COPY.archived}</WtStatusBadge> : null}
    </span>
  );
}

/** What I posted: who it went to, how many read it, and a menu to pin or archive it. */
export function PostedAnnouncements({ items, onOpen, ...actions }: PostedProps) {
  const compact = useCompactViewport();
  if (compact) {
    return (
      <ul className="wt-flush divide-y divide-wt-border">
        {items.map((item) => (
          <li key={item.id} onClick={() => onOpen(item)} className="flex cursor-pointer items-center gap-2 py-3 pl-4 pr-2 text-sm">
            <div className="min-w-0 flex-1 space-y-1">
              <Title item={item} />
              <p className="text-xs text-wt-text-muted">{sentTo(item)} · {formatApiDateDisplay(item.created_at)}</p>
              <ReachMeter label={COPY.readBy} done={item.read_count ?? 0} total={item.recipient_count ?? 0} />
            </div>
            <Actions item={item} {...actions} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <div className="wt-flush w-full overflow-x-auto">
      <WtTable>
        <TableHeader>
          <TableRow>
            <TableHead>{COPY.columns.title}</TableHead>
            <TableHead>{COPY.columns.sentTo}</TableHead>
            <TableHead>{COPY.columns.posted}</TableHead>
            <TableHead>{COPY.columns.read}</TableHead>
            <TableHead>{COPY.columns.poll}</TableHead>
            <TableHead className="w-12"><span className="sr-only">{COPY.columns.actions}</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id} className="cursor-pointer" onClick={() => onOpen(item)}>
              <TableCell className="max-w-[24rem]"><Title item={item} /></TableCell>
              <TableCell className="text-wt-text-muted">{sentTo(item)}</TableCell>
              <TableCell className="tabular-nums">{formatApiDateDisplay(item.created_at)}</TableCell>
              <TableCell><ReachMeter label={COPY.readBy} done={item.read_count ?? 0} total={item.recipient_count ?? 0} /></TableCell>
              <TableCell className="text-wt-text-muted">{item.poll ? POLL_COPY.votes(item.poll.total_voters) : "—"}</TableCell>
              <TableCell className="py-1"><Actions item={item} {...actions} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </WtTable>
    </div>
  );
}
