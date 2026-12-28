"use client";

import { Flag, MoreHorizontal, Pencil, SmilePlus, Trash2 } from "lucide-react";

import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { CHAT_COPY as COPY, CHAT_REACTIONS } from "@/constants/chat";
import { cn } from "@/lib/utils";

interface MessageActionsProps {
  mine: boolean;
  canEdit: boolean;
  onReact: (emoji: string) => void;
  onEdit: () => void;
  onDelete: () => void;
  onReport: () => void;
}

const BUTTON = "grid size-7 place-items-center rounded text-wt-text-muted hover:bg-wt-surface-2 hover:text-wt-text";
/** With a mouse the actions appear on the message; on a phone one menu is always there. */
const MOUSE_ONLY = "max-md:hidden pointer-coarse:hidden";

function Reactions({ onReact }: Pick<MessageActionsProps, "onReact">) {
  return <div className="flex">{CHAT_REACTIONS.map((emoji) => <MenuItem key={emoji} aria-label={emoji} className="size-9 justify-center p-0 text-base pointer-coarse:size-10 pointer-coarse:min-h-10" onClick={() => onReact(emoji)}>{emoji}</MenuItem>)}</div>;
}

/** React, and edit or delete (yours) or report (theirs). Also reached with the keyboard. */
export function MessageActions({ mine, canEdit, onReact, onEdit, onDelete, onReport }: MessageActionsProps) {
  return (
    <>
      <div
        className={cn(
          MOUSE_ONLY,
          "pointer-events-none absolute -top-3 right-3 flex items-center rounded-md border border-wt-border bg-wt-surface-1 p-0.5 opacity-0",
          "group-hover:pointer-events-auto group-hover:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100 has-data-popup-open:pointer-events-auto has-data-popup-open:opacity-100",
        )}
      >
        <Menu>
          <MenuTrigger className={BUTTON} title={COPY.react} aria-label={COPY.react}><SmilePlus className="size-4" aria-hidden /></MenuTrigger>
          <MenuContent side="top"><Reactions onReact={onReact} /></MenuContent>
        </Menu>
        {mine && canEdit ? <button type="button" className={BUTTON} onClick={onEdit} title={COPY.edit} aria-label={COPY.edit}><Pencil className="size-4" aria-hidden /></button> : null}
        {mine ? (
          <button type="button" className={BUTTON} onClick={onDelete} title={COPY.delete} aria-label={COPY.delete}><Trash2 className="size-4" aria-hidden /></button>
        ) : (
          <button type="button" className={BUTTON} onClick={onReport} title={COPY.report} aria-label={COPY.report}><Flag className="size-4" aria-hidden /></button>
        )}
      </div>
      <div className="absolute right-1 top-0 hidden max-md:block pointer-coarse:block">
        <Menu>
          <MenuTrigger className="grid size-10 place-items-center rounded-md text-wt-text-muted" aria-label={COPY.messageOptions}><MoreHorizontal className="size-4" aria-hidden /></MenuTrigger>
          <MenuContent>
            <Reactions onReact={onReact} />
            <MenuSeparator />
            {mine && canEdit ? <MenuItem onClick={onEdit}><Pencil aria-hidden />{COPY.edit}</MenuItem> : null}
            {mine ? <MenuItem danger onClick={onDelete}><Trash2 aria-hidden />{COPY.delete}</MenuItem> : <MenuItem onClick={onReport}><Flag aria-hidden />{COPY.report}</MenuItem>}
          </MenuContent>
        </Menu>
      </div>
    </>
  );
}
