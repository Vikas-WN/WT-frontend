"use client";

import { Menu } from "@base-ui/react/menu";
import { SquareSlash } from "lucide-react";
import { useRef } from "react";

import { ComposerButton } from "@/components/dashboard/chat/composer/ComposerButton";
import { CHAT_COMPOSER_COPY as COPY } from "@/constants/chatComposer";
import type { ChatMenuOption } from "@/types/chat";

interface Props {
  pages: ChatMenuOption[];
  commands: ChatMenuOption[];
  onPick: (option: ChatMenuOption) => void;
}

/** "Run a shortcut": the pages this person can open, and the text commands. The same list opens on "/" at the start of a message. */
export function ShortcutMenu({ pages, commands, onPick }: Props) {
  // After a pick the text box has the focus; it must not go back to this button.
  const picked = useRef(false);
  const groups = [
    { label: COPY.goTo, options: pages },
    { label: COPY.textCommands, options: commands },
  ].filter((group) => group.options.length > 0);
  return (
    <Menu.Root onOpenChange={(open) => open && (picked.current = false)}>
      <Menu.Trigger render={<ComposerButton icon={SquareSlash} label={COPY.shortcuts} keys="/" />} />
      <Menu.Portal>
        <Menu.Positioner side="top" align="start" sideOffset={6} collisionPadding={8} className="z-[250] outline-none">
          <Menu.Popup
            finalFocus={() => !picked.current}
            className="max-h-[min(24rem,var(--available-height))] w-72 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-xl border border-wt-border bg-wt-surface-1 p-1 shadow-lg outline-none"
          >
            {groups.map((group) => (
              <Menu.Group key={group.label}>
                <Menu.GroupLabel className="px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-wt-text-faint">{group.label}</Menu.GroupLabel>
                {group.options.map((option) => (
                  <Menu.Item
                    key={option.id}
                    onClick={() => {
                      picked.current = true;
                      onPick(option);
                    }}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-sm text-wt-text outline-none data-[highlighted]:bg-wt-surface-2"
                  >
                    {option.label}
                    <span className="text-xs text-wt-text-muted">{option.detail}</span>
                  </Menu.Item>
                ))}
              </Menu.Group>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
