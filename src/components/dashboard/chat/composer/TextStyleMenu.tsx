"use client";

import { Menu } from "@base-ui/react/menu";
import { Toolbar } from "@base-ui/react/toolbar";
import { ChevronDown } from "lucide-react";
import { useRef } from "react";

import { CHAT_COMPOSER_COPY as COPY, CHAT_TEXT_STYLES, type ChatTextLevel } from "@/constants/chatComposer";
import { ariaKeys, keyLabel } from "@/lib/keyLabel";
import { cn } from "@/lib/utils";

/** Paragraph, or a big, medium or small heading. */
export function TextStyleMenu({ level, onPick }: { level: ChatTextLevel; onPick: (level: ChatTextLevel) => void }) {
  // Once a style is picked the text box has the focus; it must not go back to this button.
  const picked = useRef(false);
  return (
    <Menu.Root onOpenChange={(open) => open && (picked.current = false)}>
      <Toolbar.Button
        render={<Menu.Trigger />}
        aria-label={`${COPY.textStyle}: ${CHAT_TEXT_STYLES[level].label}`}
        className="flex h-8 shrink-0 items-center gap-1 rounded-md px-2 text-xs font-medium text-wt-text-muted outline-none hover:bg-wt-surface-2 hover:text-wt-text focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]"
      >
        {CHAT_TEXT_STYLES[level].label}
        <ChevronDown className="size-3.5" aria-hidden />
      </Toolbar.Button>
      <Menu.Portal>
        <Menu.Positioner side="top" align="start" sideOffset={6} className="z-[250] outline-none">
          <Menu.Popup finalFocus={() => !picked.current} className="min-w-56 rounded-xl border border-wt-border bg-wt-surface-1 p-1 shadow-lg outline-none">
            <Menu.RadioGroup
              value={level}
              onValueChange={(value: ChatTextLevel) => {
                picked.current = true;
                onPick(value);
              }}
            >
              {CHAT_TEXT_STYLES.map((style) => (
                <Menu.RadioItem
                  key={style.level}
                  value={style.level}
                  closeOnClick
                  aria-keyshortcuts={ariaKeys(style.keys)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-6 rounded-lg px-2.5 py-1.5 text-wt-text outline-none data-[highlighted]:bg-wt-surface-2",
                    style.level === level && "bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]"
                  )}
                >
                  <span className={style.className}>{style.label}</span>
                  <span className="text-xs text-wt-text-faint">{keyLabel(style.keys)}</span>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
