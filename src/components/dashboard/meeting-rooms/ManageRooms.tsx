"use client";

import { useState } from "react";
import { Ban, MoreHorizontal } from "lucide-react";

import { RoomFormDialog } from "@/components/dashboard/meeting-rooms/RoomFormDialog";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ManagementListCard, ManagementListContent } from "@/components/dashboard/ui/ManagementListCard";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { MANAGE_ROOMS_COPY as COPY, MEETING_ROOM_COPY } from "@/constants/meetingRooms";
import { useDeactivateMeetingRoom, useMeetingRoomsList } from "@/hooks/meeting-rooms/useMeetingRooms";
import type { MeetingRoom } from "@/types/meetingRoom";

/** Every room, for the people who look after the office. */
export function ManageRooms({ headerAction, adding, onFormClosed }: { headerAction: React.ReactNode; adding: boolean; onFormClosed: () => void }) {
  const list = useMeetingRoomsList(true);
  const deactivate = useDeactivateMeetingRoom();
  const rooms = list.data ?? [];
  // The room being changed, and the one about to be deactivated.
  const [editing, setEditing] = useState<MeetingRoom | null>(null);
  const [closing, setClosing] = useState<MeetingRoom | null>(null);

  return (
    <ManagementListCard title={MEETING_ROOM_COPY.title} description={MEETING_ROOM_COPY.manageDescription} headerAction={headerAction}>
      {list.isError ? (
        <EmptyState className="border-0" title={MEETING_ROOM_COPY.loadFailed} action={<Button variant="outline" onClick={() => void list.refetch()}>{MEETING_ROOM_COPY.retry}</Button>} />
      ) : (
        <ManagementListContent isLoading={list.isLoading} isEmpty={rooms.length === 0} emptyTitle={COPY.empty} emptyDescription={COPY.emptyHint}>
          <div className="wt-flush w-full overflow-x-auto">
            <WtTable>
              <TableHeader>
                <TableRow>
                  <TableHead>{COPY.columns.room}</TableHead>
                  <TableHead>{COPY.columns.location}</TableHead>
                  <TableHead className="text-right">{COPY.columns.capacity}</TableHead>
                  <TableHead>{COPY.columns.status}</TableHead>
                  <TableHead className="w-28"><span className="sr-only">{COPY.columns.actions}</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rooms.map((room) => (
                  <TableRow key={room.id}>
                    <TableCell className="font-medium text-wt-text">{room.name}</TableCell>
                    <TableCell className="text-wt-text-muted">{room.location || "—"}</TableCell>
                    <TableCell className="text-right tabular-nums">{room.capacity ?? "—"}</TableCell>
                    <TableCell><WtStatusBadge tone={room.is_active ? "success" : "neutral"}>{room.is_active ? COPY.active : COPY.inactive}</WtStatusBadge></TableCell>
                    <TableCell className="py-1">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" aria-label={COPY.editRoom(room.name)} onClick={() => setEditing(room)}>{COPY.edit}</Button>
                        {room.is_active ? (
                          <Menu>
                            <MenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={COPY.more(room.name)} />}><MoreHorizontal aria-hidden /></MenuTrigger>
                            <MenuContent><MenuItem danger onClick={() => setClosing(room)}><Ban aria-hidden />{COPY.deactivate}</MenuItem></MenuContent>
                          </Menu>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </WtTable>
          </div>
        </ManagementListContent>
      )}
      {adding || editing ? <RoomFormDialog key={editing?.id ?? "new"} room={editing ?? undefined} onClose={() => { setEditing(null); onFormClosed(); }} /> : null}
      <ConfirmDialog
        open={Boolean(closing)}
        title={closing ? COPY.deactivateTitle(closing.name) : ""}
        description={COPY.deactivateText}
        confirmLabel={COPY.deactivate}
        tone="danger"
        loading={deactivate.isPending}
        onConfirm={() => { if (closing) deactivate.mutate(closing.id, { onSuccess: () => setClosing(null) }); }}
        onCancel={() => setClosing(null)}
      />
    </ManagementListCard>
  );
}
