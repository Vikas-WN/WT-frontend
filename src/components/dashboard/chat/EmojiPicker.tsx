"use client";

import { Smile } from "lucide-react";
import { useRef, useState } from "react";

import { ComposerButton } from "@/components/dashboard/chat/composer/ComposerButton";
import { Popover, PopoverContent, PopoverPortal, PopoverPositioner, PopoverTrigger } from "@/components/ui/popover";
import { CHAT_COPY as COPY, CHAT_EMOJI_PICKER } from "@/constants/chat";

/** The smiley button under the text box: opens a small grid of emoji and hands back the one picked. */
export function EmojiPicker({ onPick }: { onPick: (emoji: string) => void }) {
  // UI state: whether the grid is open. After a pick the text box has the focus; it must not go back to this button.
  const [open, setOpen] = useState(false);
  const picked = useRef(false);

  function toggle(next: boolean) {
    if (next) picked.current = false;
    setOpen(next);
  }
  function pick(emoji: string) {
    picked.current = true;
    setOpen(false);
    onPick(emoji);
  }

  return (
    <Popover open={open} onOpenChange={toggle}>
      <PopoverTrigger render={<ComposerButton icon={Smile} label={COPY.emoji} />} />
      <PopoverPortal>
        <PopoverPositioner side="top" align="start" sideOffset={6}>
          <PopoverContent aria-label={COPY.emoji} finalFocus={() => !picked.current} className="grid w-64 grid-cols-6 gap-0.5 border-wt-border bg-wt-surface-1 p-2">
            {CHAT_EMOJI_PICKER.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => pick(emoji)}
                className="grid size-9 place-items-center rounded-lg text-xl outline-none transition-transform hover:scale-110 hover:bg-wt-surface-2 focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]"
              >
                {emoji}
              </button>
            ))}
          </PopoverContent>
        </PopoverPositioner>
      </PopoverPortal>
    </Popover>
  );
}
