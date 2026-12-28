"use client";

import type { Editor } from "@tiptap/react";
import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { ChatAvatar } from "@/components/dashboard/chat/ChatAvatar";
import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { CHAT_MENU_LIST_ID } from "@/constants/chatComposer";
import { cn } from "@/lib/utils";
import type { ChatMenu } from "@/types/chat";
import type { ChatMenuStore } from "@/utils/chatMenuStore";
import { personKey } from "@/utils/person";

const WIDTH = 320;
const MARGIN = 8;
/** Below this much room above the text, the list opens under it. */
const ROOM_ABOVE = 340;

function placeAt(anchor: NonNullable<ChatMenu["anchor"]>) {
  const width = Math.min(WIDTH, window.innerWidth - 2 * MARGIN);
  const left = Math.max(MARGIN, Math.min(anchor.left, window.innerWidth - width - MARGIN));
  return anchor.top > ROOM_ABOVE ? { left, width, bottom: window.innerHeight - anchor.top + 6 } : { left, width, top: anchor.bottom + 6 };
}

/** The list that opens on "@" (people) or "/" (shortcuts). The cursor stays in the text; arrow keys choose, Enter picks. */
export function SuggestionMenu({ editor, store, focused }: { editor: Editor; store: ChatMenuStore; focused: boolean }) {
  const menu = useSyncExternalStore(store.subscribe, store.get, store.get);
  const shown = focused && menu?.anchor ? menu : null;
  const activeId = shown ? `${CHAT_MENU_LIST_ID}-${shown.active}` : null;

  // Side effect: tell screen readers which row is chosen, from the text box that keeps the focus.
  useEffect(() => {
    if (!activeId || editor.isDestroyed) return;
    const box = editor.view.dom;
    box.setAttribute("aria-controls", CHAT_MENU_LIST_ID);
    box.setAttribute("aria-activedescendant", activeId);
    document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
    return () => {
      box.removeAttribute("aria-controls");
      box.removeAttribute("aria-activedescendant");
    };
  }, [activeId, editor]);

  if (!shown?.anchor) return null;
  return createPortal(
    <div style={placeAt(shown.anchor)} className="fixed z-[250] overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1 shadow-lg">
      <p className="border-b border-wt-border px-3 py-1.5 text-xs font-medium text-wt-text-muted">{shown.label}</p>
      <ul id={CHAT_MENU_LIST_ID} role="listbox" aria-label={shown.label} className="max-h-72 overflow-y-auto p-1">
        {shown.options.map((option, i) => (
          <li
            key={option.id}
            id={`${CHAT_MENU_LIST_ID}-${i}`}
            role="option"
            aria-selected={i === shown.active}
            onMouseDown={(e) => e.preventDefault()}
            onMouseMove={() => i !== shown.active && store.setActive(i)}
            onClick={() => shown.pick(option)}
            className={cn("flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-wt-text", i === shown.active && "bg-wt-brand-soft")}
          >
            {/* Outside chat nobody has said yet whether there is a photo: PersonFace looks it up. */}
            {option.person && option.person.has_photo !== undefined ? <ChatAvatar size="sm" name={option.person.name} userId={option.person.user_id} hasPhoto={option.person.has_photo} /> : null}
            {option.person && option.person.has_photo === undefined ? <PersonFace name={option.person.name} who={personKey({ userId: option.person.user_id })} card={false} /> : null}
            <span className="min-w-0 flex-1 truncate font-medium">{option.label}</span>
            {option.detail ? <span className="shrink-0 truncate text-xs text-wt-text-muted">{option.detail}</span> : null}
          </li>
        ))}
      </ul>
    </div>,
    document.body
  );
}
